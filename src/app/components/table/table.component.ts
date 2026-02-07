import { Component, Inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { USER_SERVICE, IUserService } from '../../services/user-service.token';

@Component({
  selector: 'app-table',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './table.component.html',
  styleUrl: './table.component.css'
})
export class TableComponent {
  constructor(@Inject(USER_SERVICE) public userService: IUserService) { }
}
