import { Component, Inject, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { USER_SERVICE, IUserService } from '../../services/user-service.token';
import { User } from '../../models/user.model';

@Component({
  selector: 'app-dropdown',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './dropdown.component.html',
  styleUrl: './dropdown.component.css'
})
export class DropdownComponent {
  isOpen = signal(false);

  // Memoize grouped keys to iterate over them
  groupedUserKeys = computed(() => Object.keys(this.userService.groupedUsers()));

  constructor(@Inject(USER_SERVICE) public userService: IUserService) { }

  toggleDropdown() {
    this.isOpen.update(v => !v);
  }

  closeDropdown() {
    this.isOpen.set(false);
  }

  onSearch(event: Event) {
    const input = event.target as HTMLInputElement;
    this.userService.setSearchQuery(input.value);
  }

  toggleSelection(user: User) {
    this.userService.toggleSelection(user);
  }

  isSelected(user: User): boolean {
    // Check if the user is in the selectedUsers signal
    // For better performance with large lists, we should use a Set<string> of emails,
    // but here iterating is acceptable for <100 items or we can rely on the service to provide optimal lookup.
    // The service provides Signal<User[]>.
    return this.userService.selectedUsers().some(u => u.email === user.email);
  }

  // Helper for template to get users for a key
  getUsersGroup(key: string): User[] {
    return this.userService.groupedUsers()[key] || [];
  }
}
