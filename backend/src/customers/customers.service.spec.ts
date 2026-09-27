import { Repository } from 'typeorm';
import { Customer } from './customer.entity.js';
import { CustomersService } from './customers.service.js';

describe('CustomersService', () => {
  const repository = {
    findOne: vi.fn(),
    create: vi.fn(),
    save: vi.fn(),
  };
  const service = new CustomersService(
    repository as unknown as Repository<Customer>,
  );

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('creates a customer when the phone number is new', async () => {
    const customer = { fullName: 'Ada Lovelace', phone: '+15551234567' };
    repository.findOne.mockResolvedValue(null);
    repository.create.mockReturnValue(customer);
    repository.save.mockResolvedValue(customer);

    await expect(
      service.findOrCreate(customer.fullName, customer.phone),
    ).resolves.toBe(customer);
    expect(repository.create).toHaveBeenCalledWith({
      ...customer,
      address: undefined,
    });
  });
});
