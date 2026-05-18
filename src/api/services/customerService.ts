import {shopifyClient} from '../client';
import {
  CUSTOMER_LOGIN,
  CUSTOMER_REGISTER,
  CUSTOMER_RECOVER,
  GET_CUSTOMER,
  CUSTOMER_UPDATE,
  CUSTOMER_ADDRESS_CREATE,
  CUSTOMER_ADDRESS_UPDATE,
  CUSTOMER_ADDRESS_DELETE,
} from '../mutations/customer';
import type {Customer, CustomerAddress, LoginInput, RegisterInput, AddressInput} from '../types';

interface LoginResponse {
  customerAccessTokenCreate: {
    customerAccessToken: {accessToken: string; expiresAt: string} | null;
    customerUserErrors: Array<{code: string; field?: string[]; message: string}>;
  };
}

interface RegisterResponse {
  customerCreate: {
    customer: {id: string; email: string; firstName: string; lastName: string} | null;
    customerUserErrors: Array<{code: string; field?: string[]; message: string}>;
  };
}

interface RecoverResponse {
  customerRecover: {
    customerUserErrors: Array<{code: string; field?: string[]; message: string}>;
  };
}

interface CustomerResponse {
  customer: Customer;
}

interface UpdateCustomerResponse {
  customerUpdate: {
    customer: {id: string; firstName: string; lastName: string; email: string; phone: string} | null;
    customerUserErrors: Array<{code: string; field?: string[]; message: string}>;
  };
}

interface AddressCreateResponse {
  customerAddressCreate: {
    customerAddress: CustomerAddress | null;
    customerUserErrors: Array<{code: string; field?: string[]; message: string}>;
  };
}

interface AddressUpdateResponse {
  customerAddressUpdate: {
    customerAddress: CustomerAddress | null;
    customerUserErrors: Array<{code: string; field?: string[]; message: string}>;
  };
}

interface AddressDeleteResponse {
  customerAddressDelete: {
    deletedCustomerAddressId: string | null;
    customerUserErrors: Array<{code: string; field?: string[]; message: string}>;
  };
}

function checkUserErrors(
  errors: Array<{message: string}>,
  operation: string,
): void {
  if (errors.length > 0) {
    throw new Error(
      `[${operation}] ${errors.map(e => e.message).join(', ')}`,
    );
  }
}

export async function login(
  input: LoginInput,
): Promise<{accessToken: string; expiresAt: string} | null> {
  try {
    const {data} = await shopifyClient.mutate<LoginResponse>({
      mutation: CUSTOMER_LOGIN,
      variables: {input: {email: input.email, password: input.password}},
    });
    if (!data) return null;
    checkUserErrors(data.customerAccessTokenCreate.customerUserErrors, 'login');
    const token = data.customerAccessTokenCreate.customerAccessToken;
    return token ? {accessToken: token.accessToken, expiresAt: token.expiresAt} : null;
  } catch (error) {
    console.error('[customerService] login failed:', error);
    return null;
  }
}

export async function register(
  input: RegisterInput,
): Promise<{id: string; email: string; firstName: string; lastName: string} | null> {
  try {
    const {data} = await shopifyClient.mutate<RegisterResponse>({
      mutation: CUSTOMER_REGISTER,
      variables: {input},
    });
    if (!data) return null;
    checkUserErrors(data.customerCreate.customerUserErrors, 'register');
    return data.customerCreate.customer;
  } catch (error) {
    console.error('[customerService] register failed:', error);
    return null;
  }
}

export async function recoverPassword(email: string): Promise<boolean> {
  try {
    const {data} = await shopifyClient.mutate<RecoverResponse>({
      mutation: CUSTOMER_RECOVER,
      variables: {email},
    });
    if (!data) return false;
    checkUserErrors(data.customerRecover.customerUserErrors, 'recoverPassword');
    return true;
  } catch (error) {
    console.error('[customerService] recoverPassword failed:', error);
    return false;
  }
}

export async function getCustomer(
  customerAccessToken: string,
): Promise<Customer | null> {
  try {
    const {data} = await shopifyClient.query<CustomerResponse>({
      query: GET_CUSTOMER,
      variables: {customerAccessToken},
      fetchPolicy: 'network-only',
    });
    if (!data) return null;
    return data.customer;
  } catch (error) {
    console.error('[customerService] getCustomer failed:', error);
    return null;
  }
}

export async function updateCustomer(
  customerAccessToken: string,
  customer: Partial<{firstName: string; lastName: string; email: string; phone: string}>,
): Promise<{id: string; firstName: string; lastName: string; email: string; phone: string} | null> {
  try {
    const {data} = await shopifyClient.mutate<UpdateCustomerResponse>({
      mutation: CUSTOMER_UPDATE,
      variables: {customerAccessToken, customer},
    });
    if (!data) return null;
    checkUserErrors(data.customerUpdate.customerUserErrors, 'updateCustomer');
    return data.customerUpdate.customer;
  } catch (error) {
    console.error('[customerService] updateCustomer failed:', error);
    return null;
  }
}

export async function createAddress(
  customerAccessToken: string,
  address: AddressInput,
): Promise<CustomerAddress | null> {
  try {
    const {data} = await shopifyClient.mutate<AddressCreateResponse>({
      mutation: CUSTOMER_ADDRESS_CREATE,
      variables: {customerAccessToken, address},
    });
    if (!data) return null;
    checkUserErrors(data.customerAddressCreate.customerUserErrors, 'createAddress');
    return data.customerAddressCreate.customerAddress;
  } catch (error) {
    console.error('[customerService] createAddress failed:', error);
    return null;
  }
}

export async function updateAddress(
  customerAccessToken: string,
  id: string,
  address: AddressInput,
): Promise<CustomerAddress | null> {
  try {
    const {data} = await shopifyClient.mutate<AddressUpdateResponse>({
      mutation: CUSTOMER_ADDRESS_UPDATE,
      variables: {customerAccessToken, id, address},
    });
    if (!data) return null;
    checkUserErrors(data.customerAddressUpdate.customerUserErrors, 'updateAddress');
    return data.customerAddressUpdate.customerAddress;
  } catch (error) {
    console.error('[customerService] updateAddress failed:', error);
    return null;
  }
}

export async function deleteAddress(
  customerAccessToken: string,
  id: string,
): Promise<boolean> {
  try {
    const {data} = await shopifyClient.mutate<AddressDeleteResponse>({
      mutation: CUSTOMER_ADDRESS_DELETE,
      variables: {customerAccessToken, id},
    });
    if (!data) return false;
    checkUserErrors(data.customerAddressDelete.customerUserErrors, 'deleteAddress');
    return true;
  } catch (error) {
    console.error('[customerService] deleteAddress failed:', error);
    return false;
  }
}
