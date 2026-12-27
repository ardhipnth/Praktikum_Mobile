export type Role = "mahasiswa" | "admin";

export interface Profile {
    id: string;
    name: string;
    role: Role;
}
