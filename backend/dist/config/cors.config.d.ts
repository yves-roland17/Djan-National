export declare function getCorsOptions(nodeEnvironment: string | undefined, configuredOrigins?: string): {
    origin: boolean | string[];
    methods: string[];
    credentials: boolean;
};
