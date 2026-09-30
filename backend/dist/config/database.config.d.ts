interface DatabaseOptions {
    type: 'postgres';
    url?: string;
    host?: string;
    port?: number;
    username?: string;
    password?: string;
    database?: string;
    ssl?: {
        rejectUnauthorized: boolean;
    } | false;
    entities: string[];
    migrations: string[];
    synchronize: boolean;
    autoLoadEntities: boolean;
}
export declare const createDatabaseOptions: () => DatabaseOptions;
export declare const createTypeOrmDataSourceOptions: () => {
    synchronize: boolean;
    entities: string[];
    migrations: string[];
    url: string;
    ssl: {
        rejectUnauthorized: false;
    };
    host?: undefined;
    port?: undefined;
    username?: undefined;
    password?: undefined;
    database?: undefined;
    type: "postgres";
} | {
    synchronize: boolean;
    entities: string[];
    migrations: string[];
    host: string | undefined;
    port: number;
    username: string | undefined;
    password: string | undefined;
    database: string | undefined;
    url?: undefined;
    ssl?: undefined;
    type: "postgres";
};
declare const _default: (() => DatabaseOptions) & import("@nestjs/config").ConfigFactoryKeyHost<DatabaseOptions>;
export default _default;
