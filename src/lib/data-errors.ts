export class DataFileError extends Error {
    status: number;

    constructor(message: string, status = 400) {
        super(message);
        this.name = "DataFileError";
        this.status = status;
    }
}

export function getErrorResponse(error: unknown): {
    status: number;
    message: string;
} {
    if (error instanceof DataFileError) {
        return {
            status: error.status,
            message: error.message,
        };
    }

    return {
        status: 500,
        message: "Internal server error",
    };
}
