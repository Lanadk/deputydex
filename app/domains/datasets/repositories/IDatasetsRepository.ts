export interface IDatasetsRepository {
    getLastUpdate(): Promise<Date | null>;
}