import { Component, Input, forwardRef, OnDestroy, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ControlValueAccessor, FormControl, NG_VALUE_ACCESSOR, ReactiveFormsModule } from '@angular/forms';
import { BehaviorSubject, combineLatest, map, Observable, Subject, takeUntil, startWith } from 'rxjs';

export interface DropdownConfig {
  groupBy?: string;
  displayKey: string;
  multiSelect: boolean;
  groupFormatFn?: (value: any) => string;
}

@Component({
  selector: 'app-dropdown',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './dropdown.component.html',
  styleUrl: './dropdown.component.css',
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => DropdownComponent),
      multi: true
    }
  ]
})
export class DropdownComponent<T> implements ControlValueAccessor, OnInit, OnDestroy {
  @Input() set items(value: T[]) {
    this.itemsSubject.next(value);
  }
  @Input() set config(value: DropdownConfig) {
    this.configSubject.next(value);
  }

  // Internal State
  private itemsSubject = new BehaviorSubject<T[]>([]);
  private configSubject = new BehaviorSubject<DropdownConfig>({ displayKey: 'name', multiSelect: false });
  private selectedSubject = new BehaviorSubject<T[]>([]);
  private destroy$ = new Subject<void>();

  isOpen = false;
  searchControl = new FormControl('');

  // Observables for Template
  filteredItems$: Observable<T[]>;
  groupedItems$: Observable<Record<string, T[]>>;
  groupedKeys$: Observable<string[]>;
  selected$ = this.selectedSubject.asObservable();
  config$ = this.configSubject.asObservable();

  // Chips Logic
  readonly MAX_DISPLAY_CHIPS = 20;

  displayChips$ = this.selected$.pipe(
    map(selected => selected.slice(0, this.MAX_DISPLAY_CHIPS))
  );

  overflowCount$ = this.selected$.pipe(
    map(selected => Math.max(0, selected.length - this.MAX_DISPLAY_CHIPS))
  );

  // ControlValueAccessor callbacks
  onChange: (value: T[]) => void = () => { };
  onTouched: () => void = () => { };

  constructor() {
    // Filtered Items
    this.filteredItems$ = combineLatest([
      this.itemsSubject,
      this.searchControl.valueChanges.pipe(startWith('')),
      this.configSubject
    ]).pipe(
      map(([items, query, config]) => {
        const q = (query || '').toLowerCase();
        if (!q) return items;
        return items.filter(item => {
          const val = (item as any)[config.displayKey];
          return String(val).toLowerCase().includes(q);
        });
      })
    );

    // Grouped Items
    this.groupedItems$ = combineLatest([
      this.filteredItems$,
      this.configSubject
    ]).pipe(
      map(([items, config]) => {
        const groupBy = config.groupBy;
        if (!groupBy) {
          return { 'All Items': items };
        }

        const formatFn = config.groupFormatFn;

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
      })
    );

    // Group Keys
    this.groupedKeys$ = this.groupedItems$.pipe(
      map(grouped => Object.keys(grouped))
    );
  }

  ngOnInit() {
    // Subscribe to selection changes to trigger validation/touched if needed? 
    // Usually handled in toggleItem
  }

  ngOnDestroy() {
    this.destroy$.next();
    this.destroy$.complete();
  }

  // Actions
  toggleDropdown() {
    this.isOpen = !this.isOpen;
    if (!this.isOpen) {
      this.onTouched();
    }
  }

  closeDropdown() {
    this.isOpen = false;
    this.onTouched();
  }

  clearSearch() {
    this.searchControl.setValue('');
  }

  clearSelection() {
    this.updateSelection([]);
  }

  toggleItem(item: T) {
    const currentSelected = this.selectedSubject.value;
    const config = this.configSubject.value;
    const isSelected = currentSelected.includes(item);

    let newSelected: T[];

    if (config.multiSelect) {
      if (isSelected) {
        newSelected = currentSelected.filter(i => i !== item);
      } else {
        newSelected = [...currentSelected, item];
      }
    } else {
      newSelected = [item];
      this.closeDropdown();
    }

    this.updateSelection(newSelected);
  }

  removeChip(item: T, event: Event) {
    event.stopPropagation(); // Prevent dropdown toggle
    const currentSelected = this.selectedSubject.value;
    const newSelected = currentSelected.filter(i => i !== item);
    this.updateSelection(newSelected);
  }

  private updateSelection(value: T[]) {
    this.selectedSubject.next(value);
    this.onChange(value);
  }

  isSelected(item: T): boolean {
    return this.selectedSubject.value.includes(item);
  }

  getDisplayValue(item: T): string {
    return String((item as any)[this.configSubject.value.displayKey]);
  }

  // ControlValueAccessor Implementation
  writeValue(obj: any): void {
    if (obj) {
      this.selectedSubject.next(obj);
    } else {
      this.selectedSubject.next([]);
    }
  }

  registerOnChange(fn: any): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: any): void {
    this.onTouched = fn;
  }

  setDisabledState?(isDisabled: boolean): void {
    // Handle disabled state if needed
  }
}
