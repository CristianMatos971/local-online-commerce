export type UserRole = "ADMIN" | "USER";

export type ApiUser = {
    id: string;
    email: string;
    cpf?: string;
    fullName?: string;
    phone?: string;
    cep?: string;
    address?: string;
    number?: string;
    neighborhood?: string;
    city?: string;
    state?: string;
    complement?: string;
    role: UserRole;
    profileComplete: boolean;
};

export type AuthUser = Omit<ApiUser, "profileComplete"> & {
    isComplete: boolean;
};

export type LoginResponse = {
    token: string;
    user: ApiUser;
};
