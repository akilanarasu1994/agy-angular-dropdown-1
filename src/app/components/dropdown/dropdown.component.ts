import { Component, computed, input, output, signal, model } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

export interface DropdownConfig {
  groupBy?: string;      // Key to group by (e.g., 'dateAdded')
  displayKey: string;    // Key to display (e.g., 'email')
  multiSelect: boolean;
  groupFormatFn?: (value: any) => string; // Optional formatter for group headers
}

@Component({
  selector: 'app-dropdown',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './dropdown.component.html',
  styleUrl: './dropdown.component.css'
})
export class DropdownComponent<T> {
  // Inputs & Outputs
  items = input.required<T[]>();
  selected = model<T[]>([]); // Bidirectional binding
  config = input.required<DropdownConfig>();

  // Internal State
  isOpen = signal(false);
  searchTerm = signal('');

  // Computed Logic
  filteredItems = computed(() => {
    const query = this.searchTerm().toLowerCase();
    const allItems = this.items();
    const displayKey = this.config().displayKey;

    if (!query) return allItems;

    return allItems.filter(item => {
      const val = (item as any)[displayKey];
      return String(val).toLowerCase().includes(query);
    });
  });

  groupedItems = computed(() => {
    const items = this.filteredItems();
    const groupBy = this.config().groupBy;

    if (!groupBy) {
      return { 'All Items': items };
    }

    const formatFn = this.config().groupFormatFn;

    return items.reduce((acc, item) => {
      let groupKey = (item as any)[groupBy];

      if (formatFn) {
        groupKey = formatFn(groupKey);
      } else {
        groupKey = String(groupKey);
      }

      if (!acc[groupKey]) {
        acc[groupKey] = [];
      }
      acc[groupKey].push(item);
      return acc;
    }, {} as Record<string, T[]>);
  });

  groupedKeys = computed(() => Object.keys(this.groupedItems()));

  // Actions
  toggleDropdown() {
    this.isOpen.update(v => !v);
  }

  closeDropdown() {
    this.isOpen.set(false);
  }

  onSearch(event: Event) {
    const input = event.target as HTMLInputElement;
    this.searchTerm.set(input.value);
  }

  clearSearch() {
    this.searchTerm.set('');
  }

  clearSelection() {
    this.selected.set([]);
  }

  toggleItem(item: T) {
    const currentSelected = this.selected();
    const isSelected = this.isSelected(item);

    if (this.config().multiSelect) {
      if (isSelected) {
        this.selected.set(currentSelected.filter(i => i !== item));
      } else {
        this.selected.set([...currentSelected, item]);
      }
    } else {
      // Single select
      this.selected.set([item]);
      this.closeDropdown();
    }
  }

  isSelected(item: T): boolean {
    return this.selected().includes(item);
  }

  getDisplayValue(item: T): string {
    return String((item as any)[this.config().displayKey]);
  }
}
