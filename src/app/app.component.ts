import { Component, Inject, computed, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { DropdownComponent, DropdownConfig } from './components/dropdown/dropdown.component';
import { TableComponent } from './components/table/table.component';
import { USER_SERVICE, IUserService } from './services/user-service.token';
import { User } from './models/user.model';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, DropdownComponent, TableComponent],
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

  userControl = new FormControl<User[]>([]);

  // Adapter for the generic dropdown options
  users = computed(() => this.userService.users());

  constructor(@Inject(USER_SERVICE) public userService: IUserService) {
    // Sync Form Control -> Service State
    this.userControl.valueChanges
      .pipe(takeUntilDestroyed())
      .subscribe(selected => {
        this.userService.setSelectedUsers(selected || []);
      });
  }
}
