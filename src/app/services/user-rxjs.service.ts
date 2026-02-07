import { Injectable, Signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { BehaviorSubject, Observable, combineLatest, map } from 'rxjs';
import { User } from '../models/user.model';
import { IUserService } from './user-service.token';

@Injectable({
    providedIn: 'root'
})
export class UserRxjsService implements IUserService {
    private usersSubject = new BehaviorSubject<User[]>([]);
    private selectedEmailsSubject = new BehaviorSubject<Set<string>>(new Set());
    private searchQuerySubject = new BehaviorSubject<string>('');

    // Observables
    private users$ = this.usersSubject.asObservable();

    private selectedUsers$ = combineLatest([
        this.usersSubject,
        this.selectedEmailsSubject
    ]).pipe(
        map(([users, selectedEmails]) =>
            users.filter(user => selectedEmails.has(user.email))
        )
    );

    private filteredUsers$ = combineLatest([
        this.usersSubject,
        this.searchQuerySubject
    ]).pipe(
        map(([users, query]) =>
            users.filter(user => user.email.toLowerCase().includes(query.toLowerCase()))
        )
    );

    private groupedUsers$ = this.filteredUsers$.pipe(
        map(users => users.reduce((acc, user) => {
            const date = new Date(user.dateAdded);
            const key = date.toLocaleString('default', { month: 'long', year: 'numeric' });
            if (!acc[key]) {
                acc[key] = [];
            }
            acc[key].push(user);
            return acc;
        }, {} as Record<string, User[]>))
    );

    // Exposed Signals (using toSignal to adapt Observables)
    users: Signal<User[]> = toSignal(this.users$, { initialValue: [] });
    selectedUsers: Signal<User[]> = toSignal(this.selectedUsers$, { initialValue: [] });
    groupedUsers: Signal<Record<string, User[]>> = toSignal(this.groupedUsers$, { initialValue: {} });

    constructor() {
        this.generateMockData();
    }

    setSearchQuery(query: string): void {
        this.searchQuerySubject.next(query);
    }

    toggleSelection(user: User): void;
    setSelectedUsers(users: User[]): void;

    toggleSelection(user: User): void {
        const currentSelected = this.selectedEmailsSubject.value;
        const newSelected = new Set(currentSelected);
        if (newSelected.has(user.email)) {
            newSelected.delete(user.email);
        } else {
            newSelected.add(user.email);
        }
        this.selectedEmailsSubject.next(newSelected);
    }

    setSelectedUsers(users: User[]): void {
        const newSelected = new Set(users.map(u => u.email));
        this.selectedEmailsSubject.next(newSelected);
    }

    private generateMockData() {
        const mockUsers: User[] = Array.from({ length: 50 }, (_, i) => ({
            email: `user${i + 1}@example.com`,
            dateAdded: this.getRandomDate()
        }));
        this.usersSubject.next(mockUsers);
    }

    private getRandomDate(): string {
        const start = new Date(2023, 0, 1);
        const end = new Date();
        const date = new Date(start.getTime() + Math.random() * (end.getTime() - start.getTime()));
        return date.toISOString();
    }
}
