import type { Locator, Page } from '@playwright/test';

export type Guest = { email: string; firstName: string; lastName: string };
export type PaymentMethod = 'bank-transfer' | 'cash-on-delivery' | 'credit-card' | 'buy-now-pay-later' | 'gift-card';

/** Checkout steps 2-4: sign in or guest details, billing address, payment. */
export class CheckoutPage {
  readonly guestTab: Locator;
  readonly guestEmail: Locator;
  readonly guestFirstName: Locator;
  readonly guestLastName: Locator;
  readonly guestSubmit: Locator;
  readonly proceedAsGuest: Locator;
  readonly proceedSignedIn: Locator;
  readonly country: Locator;
  readonly postalCode: Locator;
  readonly houseNumber: Locator;
  readonly street: Locator;
  readonly city: Locator;
  readonly state: Locator;
  readonly proceedToPayment: Locator;
  readonly paymentMethod: Locator;
  readonly confirm: Locator;
  readonly paymentSuccess: Locator;
  readonly orderConfirmation: Locator;

  constructor(readonly page: Page) {
    this.guestTab = page.getByRole('tab', { name: 'Continue as Guest' });
    this.guestEmail = page.getByTestId('guest-email');
    this.guestFirstName = page.getByTestId('guest-first-name');
    this.guestLastName = page.getByTestId('guest-last-name');
    this.guestSubmit = page.getByTestId('guest-submit');
    this.proceedAsGuest = page.getByTestId('proceed-2-guest');
    this.proceedSignedIn = page.getByTestId('proceed-2');
    this.country = page.getByTestId('country');
    this.postalCode = page.getByTestId('postal_code');
    this.houseNumber = page.getByTestId('house_number');
    this.street = page.getByTestId('street');
    this.city = page.getByTestId('city');
    this.state = page.getByTestId('state');
    this.proceedToPayment = page.getByTestId('proceed-3');
    this.paymentMethod = page.getByTestId('payment-method');
    this.confirm = page.getByTestId('finish');
    this.paymentSuccess = page.getByTestId('payment-success-message');
    this.orderConfirmation = page.getByText(/Thanks for your order! Your invoice number is INV-\d+/);
  }

  async continueAsGuest(guest: Guest) {
    await this.guestTab.click();
    await this.guestEmail.fill(guest.email);
    await this.guestFirstName.fill(guest.firstName);
    await this.guestLastName.fill(guest.lastName);
    await this.guestSubmit.click();
    await this.proceedAsGuest.click();
  }

  /** Enters country, postcode and house number; the app looks up and fills in the rest. */
  async enterAddress(address: { country: string; postcode: string; houseNumber: string }) {
    await this.country.selectOption(address.country);
    await this.postalCode.fill(address.postcode);
    const lookup = this.page.waitForResponse((r) => r.url().includes('/postcode-lookup') && r.ok());
    await this.houseNumber.fill(address.houseNumber);
    await this.houseNumber.blur();
    await lookup;
  }

  async pay(method: PaymentMethod) {
    await this.proceedToPayment.click();
    await this.paymentMethod.selectOption(method);
    await this.confirm.click();
    await this.paymentSuccess.waitFor();
    await this.confirm.click();
  }
}
