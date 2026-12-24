import { Component, OnInit } from '@angular/core';
import { CartService } from '../cart.service';
import { FormBuilder } from '@angular/forms';
import { Firestore } from '@angular/fire/firestore';
import { collection, doc, setDoc } from 'firebase/firestore';
import { Product } from "../product";
@Component({
  selector: 'app-cart',
  standalone: false,
  templateUrl: './cart.component.html',
  styleUrls: ['./cart.component.css']
})
export class CartComponent implements OnInit {

  constructor(private store: Firestore,private cartService:CartService, private formBuilder:FormBuilder) { }

  products =  this.cartService.getProducts();

  newProductsData = this.products.map((product:Product) => product.name);
  all_prices = this.products.map((product:Product) => product.price);
  total = this.all_prices.reduce((a:number,b:number) => a + b,0)

  checkoutForm = this.formBuilder.group({
    first_name: '',
    last_name:'',
    address: '',
    email: '',
    shipping_type: ''
  });

  shippingForm = this.formBuilder.group({
    c_drop_off: null,
    boston_drop_off: null,
    ship: null
  });

  onSubmit(): void {

    window.alert('Your order has been submitted!');
    const buyers = collection(this.store, 'buyers');
    const firstName = this.checkoutForm.value.first_name;
    const buyer = firstName == null ? doc(buyers) : doc(buyers, firstName);
    void setDoc(buyer, {"purchased products": this.newProductsData,"buyer information": this.checkoutForm.value});
    this.products = this.cartService.clearCart();
    this.checkoutForm.reset();
  }


  ngOnInit(): void {
  }

}
