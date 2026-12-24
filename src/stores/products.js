import { defineStore } from 'pinia';
import { ref } from 'vue';
import { api, getApiErrorMessage } from '@/src/services/api.js';

export const useProductsStore = defineStore('products', () => {
  const products = ref([]);
  const loading = ref(false);
  const error = ref(null);

  async function fetchProducts(params) {
    loading.value = true;
    error.value = null;
    try {
      const { data } = await api.get('/products', { params });
      products.value = data.products;
    } catch (err) {
      error.value = getApiErrorMessage(err);
    } finally {
      loading.value = false;
    }
  }

  async function fetchProductById(id) {
    try {
      const { data } = await api.get(`/products/${id}`);
      return data.product;
    } catch (err) {
      throw new Error(getApiErrorMessage(err));
    }
  }

  async function createProduct(payload) {
    try {
      const { data } = await api.post('/products', payload);
      products.value.unshift(data.product);
      return data.product;
    } catch (err) {
      throw new Error(getApiErrorMessage(err));
    }
  }

  async function updateProduct(id, payload) {
    try {
      const { data } = await api.put(`/products/${id}`, payload);
      const idx = products.value.findIndex((p) => p.id === id);
      if (idx !== -1) {
        products.value[idx] = data.product;
      }
      return data.product;
    } catch (err) {
      throw new Error(getApiErrorMessage(err));
    }
  }

  async function deleteProduct(id) {
    try {
      await api.delete(`/products/${id}`);
      products.value = products.value.filter((p) => p.id !== id);
    } catch (err) {
      throw new Error(getApiErrorMessage(err));
    }
  }

  return {
    products,
    loading,
    error,
    fetchProducts,
    fetchProductById,
    createProduct,
    updateProduct,
    deleteProduct,
  };
});
