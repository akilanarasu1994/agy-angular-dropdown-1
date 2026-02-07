import { InjectionToken, Signal } from '@angular/core';
import { User } from '../models/user.model';

export interface IUserService {
    users: Signal<User[]>;
    selectedUsers: Signal<User[]>;
    groupedUsers: Signal<Record<string, User[]>>;

    // Methods to interact with data
    toggleSelection(user: User): void;
    setSelectedUsers(users: User[]): void;
    setSearchQuery(query: string): void;
}

export const USER_SERVICE = new InjectionToken<IUserService>('USER_SERVICE');
