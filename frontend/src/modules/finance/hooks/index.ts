import { useState, useEffect } from 'react';
import { invoicesService, paymentsService } from '../services';
import {
  Invoice,
  Payment,
  CreateInvoiceRequest,
  UpdateInvoiceStatusRequest,
  CreatePaymentRequest,
} from '../types';

export const useInvoices = () => {
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchInvoices = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await invoicesService.getAll();
      setInvoices(data);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchInvoices();
  }, []);

  return { invoices, loading, error, refetch: fetchInvoices };
};

export const useInvoice = (id: number) => {
  const [invoice, setInvoice] = useState<Invoice | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchInvoice = async () => {
      setLoading(true);
      setError(null);
      try {
        const data = await invoicesService.getById(id);
        setInvoice(data);
      } catch (err: any) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchInvoice();
  }, [id]);

  return { invoice, loading, error };
};

export const useInvoiceMutations = () => {
  const [loading, setLoading] = useState(false);

  const createInvoice = async (data: CreateInvoiceRequest) => {
    setLoading(true);
    try {
      return await invoicesService.create(data);
    } finally {
      setLoading(false);
    }
  };

  const updateInvoiceStatus = async (id: number, data: UpdateInvoiceStatusRequest) => {
    setLoading(true);
    try {
      return await invoicesService.updateStatus(id, data);
    } finally {
      setLoading(false);
    }
  };

  const deleteInvoice = async (id: number) => {
    setLoading(true);
    try {
      await invoicesService.delete(id);
    } finally {
      setLoading(false);
    }
  };

  return { createInvoice, updateInvoiceStatus, deleteInvoice, loading };
};

export const usePayments = (invoiceId?: number) => {
  const [payments, setPayments] = useState<Payment[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchPayments = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = invoiceId
        ? await paymentsService.getByInvoiceId(invoiceId)
        : await paymentsService.getAll();
      setPayments(data);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPayments();
  }, [invoiceId]);

  return { payments, loading, error, refetch: fetchPayments };
};

export const usePaymentMutations = () => {
  const [loading, setLoading] = useState(false);

  const createPayment = async (data: CreatePaymentRequest) => {
    setLoading(true);
    try {
      return await paymentsService.create(data);
    } finally {
      setLoading(false);
    }
  };

  const deletePayment = async (id: number) => {
    setLoading(true);
    try {
      await paymentsService.delete(id);
    } finally {
      setLoading(false);
    }
  };

  return { createPayment, deletePayment, loading };
};
