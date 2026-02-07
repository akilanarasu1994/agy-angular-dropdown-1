import { Injectable, signal, computed } from '@angular/core';
import { User } from '../models/user.model';
import { IUserService } from './user-service.token';

@Injectable({
    providedIn: 'root'
})
export class UserSignalService implements IUserService {
    // State
    private usersState = signal<User[]>([]);
    private selectedUsersState = signal<Set<string>>(new Set()); // Store emails for O(1) lookup
    private searchQuery = signal<string>('');

    // Exposed Signals
    readonly users = this.usersState.asReadonly();

    readonly filteredUsers = computed(() => {
        const query = this.searchQuery().toLowerCase();
        return this.usersState().filter(user => user.email.toLowerCase().includes(query));
    });

    readonly selectedUsers = computed(() => {
        const selected = this.selectedUsersState();
        return this.usersState().filter(user => selected.has(user.email));
    });

    readonly groupedUsers = computed(() => {
        const users = this.filteredUsers();
        return users.reduce((acc, user) => {
            const date = new Date(user.dateAdded);
            const key = date.toLocaleString('default', { month: 'long', year: 'numeric' });
            if (!acc[key]) {
                acc[key] = [];
            }
            acc[key].push(user);
            return acc;
        }, {} as Record<string, User[]>);
    });

    constructor() {
        this.generateMockData();
    }

    setSearchQuery(query: string): void {
        this.searchQuery.set(query);
    }

    toggleSelection(user: User): void {
        this.selectedUsersState.update(selected => {
            const newSelected = new Set(selected);
            if (newSelected.has(user.email)) {
                newSelected.delete(user.email);
            } else {
                newSelected.add(user.email);
            }
            return newSelected;
        });
    }

    setSelectedUsers(users: User[]): void {
        const newSelected = new Set(users.map(u => u.email));
        this.selectedUsersState.set(newSelected);
    }

    private generateMockData() {
        const mockUsers: User[] = Array.from({ length: 50 }, (_, i) => ({
            email: `user${i + 1}@example.com`,
            dateAdded: this.getRandomDate()
        }));
        this.usersState.set(mockUsers);
    }

    private getRandomDate(): string {
        const start = new Date(2023, 0, 1);
        const end = new Date();
        const date = new Date(start.getTime() + Math.random() * (end.getTime() - start.getTime()));
        return date.toISOString();
    }
}
