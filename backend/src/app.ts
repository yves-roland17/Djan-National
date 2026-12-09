import express, { type RequestHandler } from 'express';
import cors from 'cors';
import helmet from 'helmet';
import multer from 'multer';
import { config } from './config.js';
import { prisma } from './prisma.js';
import { asyncHandler, errorHandler, HttpError } from './errors.js';
import { authenticate, login } from './auth.js';
import { deleteImage, uploadImage } from './storage.js';

const app = express();
app.use(helmet({ crossOriginResourcePolicy: { policy: 'cross-origin' } }));
app.use(
  cors({
    origin: config.nodeEnv === 'production' ? config.corsOrigins : true,
    credentials: true,
    methods: ['GET', 'POST', 'PATCH', 'DELETE'],
  }),
);
app.use(express.json({ limit: '1mb' }));

const limiter = (limit: number, windowMs: number): RequestHandler => {
  const entries = new Map<string, { count: number; resetAt: number }>();
  return (request, response, next) => {
    const key = `${request.ip}:${request.method}:${request.path}`;
    const now = Date.now();
    let entry = entries.get(key);
    if (!entry || entry.resetAt <= now) {
      entry = { count: 0, resetAt: now + windowMs };
      entries.set(key, entry);
    }
    if (entry.count >= limit) {
      response.setHeader(
        'Retry-After',
        Math.ceil((entry.resetAt - now) / 1000),
      );
      return next(new HttpError(429, 'Too Many Requests'));
    }
    entry.count++;
    next();
  };
};

const text = (value: unknown, name: string, required = true) => {
  if (typeof value !== 'string' || (required && !value.trim()))
    throw new HttpError(400, `${name} est requis`);
  return value.trim();
};
const number = (value: unknown, name: string, integer = false) => {
  const parsed = typeof value === 'number' ? value : Number(value);
  if (
    !Number.isFinite(parsed) ||
    parsed < 0 ||
    (integer && !Number.isInteger(parsed))
  )
    throw new HttpError(400, `${name} doit être un nombre valide`);
  return parsed;
};
const uuid = (value: string | string[]) => {
  const id = Array.isArray(value) ? value[0] : value;
  if (
    !id ||
    !/^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(
      id,
    )
  )
    throw new HttpError(400, 'Identifiant invalide');
  return id;
};
const resource = <T>(value: T | null | undefined, message: string): T => {
  if (!value) throw new HttpError(404, message);
  return value;
};

app.get('/', (_request, response) =>
  response.json({ name: 'Djan National API', status: 'ok' }),
);
app.get('/health', (_request, response) => response.json({ status: 'ok' }));

app.post(
  '/auth/login',
  limiter(5, 60_000),
  asyncHandler(async (request, response) => {
    const email = text(request.body?.email, 'email');
    const password = text(request.body?.password, 'password');
    if (!/^\S+@\S+\.\S+$/.test(email) || password.length < 6)
      throw new HttpError(400, 'E-mail ou mot de passe invalide');
    response.status(201).json(await login(email, password));
  }),
);

app.get(
  '/categories',
  asyncHandler(async (request, response) => {
    const where =
      request.query.active === 'true' ? { isActive: true } : undefined;
    response.json(
      await prisma.category.findMany({ where, orderBy: { name: 'asc' } }),
    );
  }),
);
app.get(
  '/categories/:id',
  asyncHandler(async (request, response) =>
    response.json(
      resource(
        await prisma.category.findUnique({
          where: { id: uuid(request.params.id) },
        }),
        'Catégorie introuvable',
      ),
    ),
  ),
);
app.post(
  '/categories',
  authenticate,
  asyncHandler(async (request, response) => {
    const name = text(request.body?.name, 'name');
    response.status(201).json(
      await prisma.category.create({
        data: {
          name,
          slug: request.body.slug ? text(request.body.slug, 'slug') : null,
          isActive: request.body.isActive ?? true,
        },
      }),
    );
  }),
);
app.patch(
  '/categories/:id',
  authenticate,
  asyncHandler(async (request, response) => {
    const id = uuid(request.params.id);
    resource(
      await prisma.category.findUnique({ where: { id } }),
      'Catégorie introuvable',
    );
    const data: { name?: string; slug?: string | null; isActive?: boolean } =
      {};
    if (request.body.name !== undefined)
      data.name = text(request.body.name, 'name');
    if (request.body.slug !== undefined)
      data.slug = request.body.slug ? text(request.body.slug, 'slug') : null;
    if (request.body.isActive !== undefined)
      data.isActive = Boolean(request.body.isActive);
    response.json(await prisma.category.update({ where: { id }, data }));
  }),
);
app.delete(
  '/categories/:id',
  authenticate,
  asyncHandler(async (request, response) => {
    const id = uuid(request.params.id);
    resource(
      await prisma.category.findUnique({ where: { id } }),
      'Catégorie introuvable',
    );
    response.json(await prisma.category.delete({ where: { id } }));
  }),
);

const productQuery = (request: express.Request, all = false) => ({
  ...(all ? {} : { isActive: true }),
  ...(request.query.categoryId
    ? { categoryId: uuid(String(request.query.categoryId)) }
    : {}),
  ...(request.query.search
    ? {
        name: {
          contains: String(request.query.search),
          mode: 'insensitive' as const,
        },
      }
    : {}),
});
app.get(
  '/products',
  asyncHandler(async (request, response) =>
    response.json(
      await prisma.product.findMany({
        where: productQuery(request),
        include: { category: true, images: true },
        orderBy: { createdAt: 'desc' },
      }),
    ),
  ),
);
app.get(
  '/products/admin/all',
  authenticate,
  asyncHandler(async (request, response) =>
    response.json(
      await prisma.product.findMany({
        where: productQuery(request, true),
        include: { category: true, images: true },
        orderBy: { createdAt: 'desc' },
      }),
    ),
  ),
);
app.get(
  '/products/:id',
  asyncHandler(async (request, response) =>
    response.json(
      resource(
        await prisma.product.findUnique({
          where: { id: uuid(request.params.id) },
          include: { category: true, images: true },
        }),
        'Produit introuvable',
      ),
    ),
  ),
);

function productData(body: any, partial = false) {
  const data: any = {};
  if (!partial || body.name !== undefined) data.name = text(body.name, 'name');
  if (body.description !== undefined)
    data.description = body.description
      ? text(body.description, 'description')
      : null;
  if (!partial || body.price !== undefined)
    data.price = number(body.price, 'price');
  if (body.stock !== undefined) data.stock = number(body.stock, 'stock', true);
  if (body.isActive !== undefined) data.isActive = Boolean(body.isActive);
  if (!partial || body.categoryId !== undefined)
    data.categoryId = uuid(text(body.categoryId, 'categoryId'));
  return data;
}
app.post(
  '/products',
  authenticate,
  asyncHandler(async (request, response) => {
    const data = productData(request.body);
    resource(
      await prisma.category.findUnique({ where: { id: data.categoryId } }),
      'Catégorie invalide',
    );
    response.status(201).json(
      await prisma.product.create({
        data: {
          ...data,
          stock: data.stock ?? 0,
          isActive: data.isActive ?? true,
        },
        include: { category: true, images: true },
      }),
    );
  }),
);
app.patch(
  '/products/:id',
  authenticate,
  asyncHandler(async (request, response) => {
    const id = uuid(request.params.id);
    resource(
      await prisma.product.findUnique({ where: { id } }),
      'Produit introuvable',
    );
    const data = productData(request.body, true);
    if (data.categoryId)
      resource(
        await prisma.category.findUnique({ where: { id: data.categoryId } }),
        'Catégorie invalide',
      );
    response.json(
      await prisma.product.update({
        where: { id },
        data,
        include: { category: true, images: true },
      }),
    );
  }),
);
app.delete(
  '/products/:id',
  authenticate,
  asyncHandler(async (request, response) => {
    const id = uuid(request.params.id);
    const product = resource(
      await prisma.product.findUnique({
        where: { id },
        include: { images: true },
      }),
      'Produit introuvable',
    );
    const orderItemCount = await prisma.orderItem.count({
      where: { productId: id },
    });
    if (orderItemCount > 0)
      throw new HttpError(
        409,
        'Ce produit figure dans des commandes. Désactivez-le au lieu de le supprimer pour conserver l’historique.',
      );
    for (const image of product.images) await deleteImage(image.url);
    response.json(await prisma.product.delete({ where: { id } }));
  }),
);

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 },
});
app.post(
  '/products/:id/images',
  authenticate,
  upload.single('file'),
  asyncHandler(async (request, response) => {
    const id = uuid(request.params.id);
    const product = resource(
      await prisma.product.findUnique({
        where: { id },
        include: { images: true },
      }),
      'Produit introuvable',
    );
    if (!request.file) throw new HttpError(400, 'Fichier image requis');
    const url = await uploadImage(request.file);
    response.status(201).json(
      await prisma.productImage.create({
        data: { productId: product.id, url, position: product.images.length },
      }),
    );
  }),
);
app.delete(
  '/products/images/:imageId',
  authenticate,
  asyncHandler(async (request, response) => {
    const id = uuid(request.params.imageId);
    const image = resource(
      await prisma.productImage.findUnique({ where: { id } }),
      'Image introuvable',
    );
    await deleteImage(image.url);
    response.json(await prisma.productImage.delete({ where: { id } }));
  }),
);

function whatsapp(order: any) {
  const lines = [
    `Nouvelle commande #${order.id.slice(0, 8).toUpperCase()}`,
    '',
    `Client : ${order.customer.fullName}`,
    `Téléphone : ${order.customer.phone}`,
  ];
  if (order.customer.address) lines.push(`Adresse : ${order.customer.address}`);
  if (order.deliveryDetails)
    lines.push(`Précisions : ${order.deliveryDetails}`);
  if (order.comment) lines.push(`Commentaire : ${order.comment}`);
  lines.push('', 'Détail :');
  for (const item of order.items) {
    const options = [
      item.size && `Taille : ${item.size}`,
      item.color && `Couleur : ${item.color}`,
    ].filter(Boolean);
    lines.push(
      `- ${item.product.name} x${item.quantity} — ${(Number(item.unitPrice) * item.quantity).toLocaleString('fr-FR')} FCFA`,
    );
    if (options.length) lines.push(`  ${options.join(' · ')}`);
    const image = item.product.images?.[0]?.url;
    if (image) lines.push(`  Image : ${image}`);
  }
  lines.push('', `Total : ${Number(order.total).toLocaleString('fr-FR')} FCFA`);
  return `https://wa.me/${config.whatsappPhone}?text=${encodeURIComponent(lines.join('\n'))}`;
}
const availableSizes = new Set(['M', 'L', 'XL', 'XXL', 'XXXL']);
const availableColors = new Set(['Blanc', 'Noir', 'Rose', 'Gris', 'Rouge']);
const orderInclude = {
  customer: true,
  items: {
    include: {
      product: {
        include: {
          images: { orderBy: { position: 'asc' }, take: 1 },
        },
      },
    },
  },
} as const;
app.post(
  '/orders',
  asyncHandler(async (request, response) => {
    const body = request.body ?? {};
    const fullName = text(body.fullName, 'fullName');
    const phone = text(body.phone, 'phone');
    if (!Array.isArray(body.items) || body.items.length < 1)
      throw new HttpError(400, 'items doit contenir au moins un article');
    for (const item of body.items) {
      uuid(text(item.productId, 'productId'));
      number(item.quantity, 'quantity', true);
      if (item.quantity < 1)
        throw new HttpError(400, 'La quantité doit être positive');
      if (item.size !== undefined && item.size !== null && !availableSizes.has(item.size))
        throw new HttpError(400, 'Taille invalide');
      if (item.color !== undefined && item.color !== null && !availableColors.has(item.color))
        throw new HttpError(400, 'Couleur invalide');
    }
    for (const name of ['address', 'deliveryDetails', 'comment'])
      if (body[name] !== undefined && typeof body[name] !== 'string')
        throw new HttpError(400, `${name} est invalide`);
    if (body.deliveryDetails?.length > 500 || body.comment?.length > 1000)
      throw new HttpError(400, 'Texte trop long');
    const order = await prisma.$transaction(async (tx) => {
      let customer = await tx.customer.findUnique({ where: { phone } });
      customer = customer
        ? await tx.customer.update({
            where: { id: customer.id },
            data: { fullName, address: body.address ?? customer.address },
          })
        : await tx.customer.create({
            data: { fullName, phone, address: body.address || null },
          });
      let totalCents = 0;
      const items: Array<{
        productId: string;
        quantity: number;
        size: string | null;
        color: string | null;
        unitPrice: number;
      }> = [];
      for (const input of body.items) {
        const product = await tx.product.findUnique({
          where: { id: input.productId },
        });
        if (!product)
          throw new HttpError(404, `Produit ${input.productId} introuvable`);
        const updated = await tx.product.updateMany({
          where: { id: product.id, stock: { gte: input.quantity } },
          data: { stock: { decrement: input.quantity } },
        });
        if (!updated.count)
          throw new HttpError(400, `Stock insuffisant pour "${product.name}"`);
        const unitPrice = Number(product.price);
        items.push({
          productId: product.id,
          quantity: input.quantity,
          size: input.size ?? null,
          color: input.color ?? null,
          unitPrice,
        });
        totalCents += Math.round(unitPrice * 100) * input.quantity;
      }
      return tx.order.create({
        data: {
          customerId: customer.id,
          total: totalCents / 100,
          deliveryDetails: body.deliveryDetails?.trim() || null,
          comment: body.comment?.trim() || null,
          items: { create: items },
        },
        include: orderInclude,
      });
    });
    response.status(201).json({ order, whatsappLink: whatsapp(order) });
  }),
);
app.get(
  '/orders',
  authenticate,
  asyncHandler(async (request, response) => {
    const status = request.query.status
      ? String(request.query.status)
      : undefined;
    if (
      status &&
      !['pending', 'confirmed', 'delivered', 'cancelled'].includes(status)
    )
      throw new HttpError(400, 'Statut invalide');
    response.json(
      await prisma.order.findMany({
        where: status ? { status: status as any } : undefined,
        include: orderInclude,
        orderBy: { createdAt: 'desc' },
      }),
    );
  }),
);
app.get(
  '/orders/stats/dashboard',
  authenticate,
  asyncHandler(async (_request, response) => {
    const [totalOrders, pendingOrders, revenue] = await Promise.all([
      prisma.order.count(),
      prisma.order.count({ where: { status: 'pending' } }),
      prisma.order.aggregate({
        where: { status: { not: 'cancelled' } },
        _sum: { total: true },
      }),
    ]);
    response.json({
      totalOrders,
      pendingOrders,
      totalRevenue: Number(revenue._sum.total ?? 0),
    });
  }),
);
app.get(
  '/orders/:id',
  authenticate,
  asyncHandler(async (request, response) =>
    response.json(
      resource(
        await prisma.order.findUnique({
          where: { id: uuid(request.params.id) },
          include: orderInclude,
        }),
        'Commande introuvable',
      ),
    ),
  ),
);
app.patch(
  '/orders/:id/status',
  authenticate,
  asyncHandler(async (request, response) => {
    const id = uuid(request.params.id);
    const status = text(request.body?.status, 'status');
    if (!['pending', 'confirmed', 'delivered', 'cancelled'].includes(status))
      throw new HttpError(400, 'Statut invalide');
    resource(
      await prisma.order.findUnique({ where: { id } }),
      'Commande introuvable',
    );
    response.json(
      await prisma.order.update({
        where: { id },
        data: { status: status as any },
        include: orderInclude,
      }),
    );
  }),
);
app.delete(
  '/orders/:id',
  authenticate,
  asyncHandler(async (request, response) => {
    const id = uuid(request.params.id);
    resource(
      await prisma.order.findUnique({ where: { id } }),
      'Commande introuvable',
    );
    await prisma.order.delete({ where: { id } });
    response.status(204).send();
  }),
);

app.use(errorHandler);
export default app;
