import { Location } from '@angular/common';
import { Pipe, PipeTransform } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { NoopAnimationsModule } from '@angular/platform-browser/animations';
import { Router } from '@angular/router';

import { PageErrorComponent } from './page-error.component';

@Pipe({ name: 'translate' })
class TranslatePipeStub implements PipeTransform {
  transform(value: string): string {
    return value;
  }
}

describe('PageErrorComponent', () => {
  let component: PageErrorComponent;
  let fixture: ComponentFixture<PageErrorComponent>;
  let router: { navigateByUrl: jest.Mock };
  let location: { back: jest.Mock };

  beforeEach(async () => {
    router = { navigateByUrl: jest.fn() };
    location = { back: jest.fn() };

    await TestBed.configureTestingModule({
      imports: [NoopAnimationsModule],
      declarations: [PageErrorComponent, TranslatePipeStub],
      providers: [
        { provide: Router, useValue: router },
        { provide: Location, useValue: location }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(PageErrorComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should render the 404 code with translated title, message and actions', () => {
    const compiled = fixture.nativeElement as HTMLElement;

    expect(component).toBeTruthy();
    expect(compiled.querySelector('h1')?.textContent?.trim()).toBe('404');
    expect(compiled.textContent).toContain('PageError.Title');
    expect(compiled.textContent).toContain('PageError.Message');
    expect(compiled.textContent).toContain('PageError.BackToHome');
    expect(compiled.textContent).toContain('PageError.GoBack');
  });

  it('should hide the back action when showBackButton is false', () => {
    fixture.componentRef.setInput('showBackButton', false);
    fixture.detectChanges();

    expect((fixture.nativeElement as HTMLElement).textContent).not.toContain('PageError.GoBack');
  });

  it('should delegate navigation actions to router and location services', () => {
    component.goHome();
    component.goBack();

    expect(router.navigateByUrl).toHaveBeenCalledWith('/');
    expect(location.back).toHaveBeenCalled();
  });
});
