import { useState } from 'react';
import type { Product, FormErrors } from '../types/api';
import { validateOrderForm, hasErrors } from '../utils/validation';

interface OrderFormProps {
  products: Product[];
  onSubmit: (customerName: string, productId: number) => Promise<{ success: boolean; error?: string }>;
  disabled?: boolean;
}

function OrderForm({ products, onSubmit, disabled }: OrderFormProps) {
  const [customerName, setCustomerName] = useState('');
  const [productId, setProductId] = useState<number | ''>('');
  const [errors, setErrors] = useState<FormErrors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitSuccess, setSubmitSuccess] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (disabled || isSubmitting) return;

    // Reset previous success state
    setSubmitSuccess(false);
    
    const validationErrors = validateOrderForm(customerName, productId, products);
    setErrors(validationErrors);
    
    if (hasErrors(validationErrors)) {
      return;
    }

    setIsSubmitting(true);
    
    try {
      const result = await onSubmit(customerName.trim(), Number(productId));
      
      if (result.success) {
        // Reset form on success
        setCustomerName('');
        setProductId('');
        setErrors({});
        setSubmitSuccess(true);
        
        setTimeout(() => setSubmitSuccess(false), 3000); //TODO Toast service / event handler
      } else {
        setErrors({ general: result.error || 'Failed to create order' });
      }
    } catch (error) {
      setErrors({ 
        general: error instanceof Error ? error.message : 'Failed to create order' 
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCustomerNameChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setCustomerName(value);
    
    // Clear customer name error when user starts typing
    if (errors.customerName) {
      setErrors(prev => ({ ...prev, customerName: undefined }));
    }
  };

  const handleProductChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const value = e.target.value;
    setProductId(value === '' ? '' : Number(value));
    
    // Clear product error when user selects
    if (errors.productId)
      setErrors(prev => ({ ...prev, productId: undefined }));
  };

  return (
    <>
      <form onSubmit={handleSubmit} className="order-form">
        {/* General Error */}
        {errors.general && (
          <div className="order-form__message order-form__message--error">
            {errors.general}
          </div>
        )}

      {/* Customer Name Field */}
      <div className="order-form__group">
        <label htmlFor="customerName" className="order-form__label">
          Customer Name
        </label>
        <input
          type="text"
          id="customerName"
          value={customerName}
          onChange={handleCustomerNameChange}
          className={`order-form__input ${errors.customerName ? 'order-form__input--error' : ''}`}
          placeholder="Enter customer name"
          disabled={disabled || isSubmitting}
          autoComplete="name"
        />
        {errors.customerName && (
          <span className="order-form__error">{errors.customerName}</span>
        )}
        <small className={errors.customerName ? "order-form__hint order-form__hint--offset-hint" : "order-form__hint"}>
          2-50 characters, letters, spaces, and hyphens only
        </small>
      </div>

      {/* Product Selection Field */}
      <div className="order-form__group">
        <label htmlFor="productId" className="order-form__label">
          Product
        </label>
        <select
          id="productId"
          value={productId}
          onChange={handleProductChange}
          className={`order-form__select ${errors.productId ? 'order-form__select--error' : ''}`}
          disabled={disabled || isSubmitting}
        >
          <option value="">Select a product...</option>
          {products.map(product => (
            <option key={product.id} value={product.id}>
              {product.name} - ${product.price}
            </option>
          ))}
        </select>
        {errors.productId && (
          <span className="order-form__error">{errors.productId}</span>
        )}
      </div>

      {/* Submit Button */}
      <button
        type="submit"
        className="order-form__submit"
        disabled={disabled || isSubmitting || hasErrors(errors)}
      >
        {isSubmitting ? 'Creating Order...' : 'Submit Order'}
      </button>

      {disabled && (
        <p className="order-form__disabled-message">
          Form disabled due to connection issues. Please wait for reconnection.
        </p>
      )}
    </form>
    </>
  );
}

export default OrderForm;
