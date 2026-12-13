import { DatePipe } from '@angular/common';
import { Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { isTimestampValue } from '@pidrang/core';
import { injectResourceShowState } from '@pidrang/demo-shared';

@Component({
  selector: 'app-resource-show-page',
  imports: [RouterLink, DatePipe],
  template: `
    <h1 class="text-2xl font-semibold text-gray-900">
      {{ title() }} — {{ label() }}
    </h1>
    @if (canList()) {
      <a [routerLink]="['/', resource()]" class="text-blue-600 hover:underline"
        >Back to list</a
      >
    }
    @if (record.isLoading()) {
      <p role="status" class="mt-4 text-gray-600">Loading…</p>
    }
    @if (record.error(); as loadError) {
      <p role="alert" class="mt-4 text-red-600">{{ loadError.message }}</p>
      <button
        type="button"
        (click)="record.reload()"
        class="mt-2 rounded border border-gray-300 px-3 py-1 text-sm hover:bg-gray-50"
      >
        Retry
      </button>
    } @else if (record.value(); as record) {
      <dl class="mt-4 grid grid-cols-[max-content_1fr] gap-x-4 gap-y-2">
        @for (field of fields(); track field.name) {
          <dt class="font-medium text-gray-700">
            {{ field.label ?? field.name }}
          </dt>
          @let value = record[field.name];
          <dd class="text-gray-900">
            {{
              isTimestampValue(field, value) ? (value | date: 'medium') : value
            }}
          </dd>
        }
      </dl>
    }
  `,
})
export class ResourceShowPage {
  readonly resource = input.required<string>();
  readonly id = input.required<string>();

  private readonly state = injectResourceShowState(this.resource, this.id);
  protected readonly title = this.state.title;
  protected readonly record = this.state.record;
  protected readonly label = this.state.label;
  protected readonly canList = this.state.canList;
  protected readonly fields = this.state.fields;
  protected readonly isTimestampValue = isTimestampValue;
}
