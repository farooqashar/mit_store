import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Firestore } from '@angular/fire/firestore';
import { ReactiveFormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { deleteApp, FirebaseApp, initializeApp } from 'firebase/app';
import { disableNetwork, doc, getDocFromCache, getFirestore } from 'firebase/firestore';

import { CartService } from '../cart.service';
import { products } from '../products';
import { CartComponent } from './cart.component';

describe('CartComponent', () => {
  let component: CartComponent;
  let fixture: ComponentFixture<CartComponent>;
  let app: FirebaseApp;
  let store: Firestore;

  beforeEach(async () => {
    app = initializeApp({ projectId: 'demo-mit-store' }, 'cart-spec');
    store = getFirestore(app);
    await disableNetwork(store);

    await TestBed.configureTestingModule({
      declarations: [ CartComponent ],
      imports: [ReactiveFormsModule, RouterModule.forRoot([])],
      providers: [provideHttpClient(), provideHttpClientTesting(), { provide: Firestore, useValue: store }]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(CartComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  afterEach(() => deleteApp(app));

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('writes the current cart to the named buyer and prevents resubmission after reset', async () => {
    const alert = spyOn(window, 'alert');
    const details = {
      first_name: 'Ada',
      last_name: 'Lovelace',
      address: '1 Main St',
      email: 'ada@example.com',
      shipping_type: 'Campus'
    };
    const cart = TestBed.inject(CartService);
    cart.addToCart(products[0]);
    component.checkoutForm.setValue(details);

    component.onSubmit();

    const buyer = await getDocFromCache(doc(store, 'buyers', 'Ada'));
    expect(buyer.data()).toEqual({
      'purchased products': [products[0].name],
      'buyer information': details
    });
    expect(cart.getProducts()).toEqual([]);
    expect(component.checkoutForm.value.first_name).toBeNull();

    component.onSubmit();
    expect(alert).toHaveBeenCalledTimes(1);
  });

  it('does not submit an empty cart even when the buyer has a name', () => {
    const alert = spyOn(window, 'alert');
    component.checkoutForm.patchValue({ first_name: 'Ada' });

    component.onSubmit();

    expect(alert).not.toHaveBeenCalled();
  });

  it('does not submit a cart without a buyer name', () => {
    const alert = spyOn(window, 'alert');
    const cart = TestBed.inject(CartService);
    cart.addToCart(products[0]);
    component.checkoutForm.patchValue({ first_name: ' ' });

    component.onSubmit();

    expect(alert).not.toHaveBeenCalled();
    expect(cart.getProducts()).toEqual([products[0]]);
  });
});
