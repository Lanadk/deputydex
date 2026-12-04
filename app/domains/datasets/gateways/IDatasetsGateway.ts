export interface IDatasetsGateway {
    getLastUpdate(): Promise<Date>;
}