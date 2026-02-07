import { Component, Inject, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DropdownComponent, DropdownConfig } from './components/dropdown/dropdown.component';
import { TableComponent } from './components/table/table.component';
import { USER_SERVICE, IUserService } from './services/user-service.token';
import { User } from './models/user.model';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, DropdownComponent, TableComponent],
  templateUrl: './app.component.html',
  styleUrl: './app.component.css'
})
export class AppComponent {
  title = 'agy-angular-dropdown-1';

  dropdownConfig: DropdownConfig = {
    groupBy: 'dateAdded',
    displayKey: 'email',
    multiSelect: true,
    groupFormatFn: (dateString: string) => {
      const date = new Date(dateString);
      return date.toLocaleString('default', { month: 'long', year: 'numeric' });
    }
  };

  // Adapters for the generic dropdown
  users = computed(() => this.userService.users());
  selectedUsers = computed(() => this.userService.selectedUsers());

  // Note: DropdownComponent "selected" is two-way binding or input/output.
  // Since we use the service as source of truth, we handle the event.

  constructor(@Inject(USER_SERVICE) public userService: IUserService) { }

  onSelectionChange(selected: User[]) {
    this.userService.setSelectedUsers(selected);
  }
}
