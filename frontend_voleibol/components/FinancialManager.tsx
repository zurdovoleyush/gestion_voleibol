import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { FinanceAccount, FinanceAccountFormData, AccountType, Transaction, EntityType, Institution, IncomeVoucher, ExpenseVoucher, IncomeVoucherFormData, ExpenseVoucherFormData, Supplier } from '../types';
import { Button } from './ui/Button';
import { Input, Textarea } from './ui/Input';
import { Select } from './ui/Select';
import { Modal } from './Modal';
import { Table, ColumnDefinition } from './ui/Table';

const FINANCE_ACCOUNTS_STORAGE_KEY = 'sgfv_finance_accounts';
const TRANSACTIONS_STORAGE_KEY = 'sgfv_transactions';
const INSTITUTIONS_STORAGE_KEY = 'sgfv_institutions';
const INCOME_VOUCHERS_STORAGE_KEY = 'sgfv_income_vouchers';
const EXPENSE_VOUCHERS_STORAGE_KEY = 'sgfv_expense_vouchers';
const SUPPLIERS_STORAGE_KEY = 'sgfv_suppliers';

// --- Default Asset Account for automated transactions ---
const DEFAULT_CASH_ACCOUNT_ID = 'acc_1.1.1';

const MOCK_FINANCE_ACCOUNTS: FinanceAccount[] = [
    { id: 'acc_1', name: 'Activos', code: '1', type: AccountType.ASSET, description: 'Recursos controlados por la entidad.', is_active: true, is_debit: true, parent_id: null },
    { id: 'acc_1.1', name: 'Activos Corrientes', code: '1.1', type: AccountType.ASSET, description: 'Activos que se espera convertir en efectivo en menos de un año.', is_active: true, is_debit: true, parent_id: 'acc_1' },
    { id: 'acc_1.1.1', name: 'Caja y Bancos', code: '1.1.1', type: AccountType.ASSET, description: 'Dinero en efectivo y en cuentas bancarias.', is_active: true, is_debit: true, parent_id: 'acc_1.1' },
    { id: 'acc_1.1.2', name: 'Cuentas por Cobrar', code: '1.1.2', type: AccountType.ASSET, description: 'Dinero adeudado por instituciones.', is_active: true, is_debit: true, parent_id: 'acc_1.1' },
    { id: 'acc_4', name: 'Ingresos', code: '4', type: AccountType.INCOME, description: 'Ingresos operativos y no operativos.', is_active: true, is_debit: false, parent_id: null },
    { id: 'acc_4.1', name: 'Ingresos por Torneos', code: '4.1', type: AccountType.INCOME, description: 'Cuotas de inscripción a torneos.', is_active: true, is_debit: false, parent_id: 'acc_4' },
    { id: 'acc_4.2', name: 'Ingresos por Afiliaciones', code: '4.2', type: AccountType.INCOME, description: 'Cuotas anuales de afiliación de instituciones.', is_active: true, is_debit: false, parent_id: 'acc_4' },
    { id: 'acc_5', name: 'Gastos', code: '5', type: AccountType.EXPENSE, description: 'Costos para operar la federación.', is_active: true, is_debit: true, parent_id: null },
    { id: 'acc_5.1', name: 'Gastos de Arbitraje', code: '5.1', type: AccountType.EXPENSE, description: 'Pagos a árbitros por partidos.', is_active: true, is_debit: true, parent_id: 'acc_5' },
    { id: 'acc_5.2', name: 'Alquiler de Sedes', code: '5.2', type: AccountType.EXPENSE, description: 'Costos de alquiler de canchas y oficinas.', is_active: true, is_debit: true, parent_id: 'acc_5' },
];

const accountTypeOptions = Object.values(AccountType).map(at => ({ value: at, label: at }));


// #region Child Components
const AccountManager = ({ accounts, setAccounts, isLoading, parentAccountOptions }: { accounts: FinanceAccount[], setAccounts: React.Dispatch<React.SetStateAction<FinanceAccount[]>>, isLoading: boolean, parentAccountOptions: { value: string, label: string }[] }) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingAccount, setEditingAccount] = useState<FinanceAccount | null>(null);
  const [formData, setFormData] = useState<FinanceAccountFormData>({ name: '', code: '', type: '', description: '', is_active: true, parent_id: null });
  const [showDeleteConfirm, setShowDeleteConfirm] = useState<FinanceAccount | null>(null);

  const handleInputChange = useCallback((e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value, type } = e.target;
    const isCheckbox = type === 'checkbox';
    setFormData(prev => ({ ...prev, [name]: isCheckbox ? (e.target as HTMLInputElement).checked : value }));
  }, []);

  const openModalForCreate = useCallback(() => {
    setEditingAccount(null);
    setFormData({ name: '', code: '', type: '', description: '', is_active: true, parent_id: null });
    setIsModalOpen(true);
  }, []);

  const openModalForEdit = useCallback((account: FinanceAccount) => {
    setEditingAccount(account);
    setFormData({ name: account.name, code: account.code, type: account.type, description: account.description || '', is_active: account.is_active, parent_id: account.parent_id });
    setIsModalOpen(true);
  }, []);

  const closeModal = useCallback(() => setIsModalOpen(false), []);

  const handleSaveAccount = useCallback(() => {
    if (!formData.name.trim() || !formData.code.trim() || !formData.type) {
      alert('Nombre, Código y Tipo son campos obligatorios.');
      return;
    }
    const isDebit = [AccountType.ASSET, AccountType.EXPENSE].includes(formData.type as AccountType);
    if (editingAccount) {
      setAccounts(prev => prev.map(a => a.id === editingAccount.id ? { ...editingAccount, ...formData, type: formData.type as AccountType, description: formData.description.trim() || null, is_debit: isDebit } : a));
    } else {
      const newAccount: FinanceAccount = { id: `acc_${Date.now()}`, ...formData, name: formData.name.trim(), code: formData.code.trim(), type: formData.type as AccountType, description: formData.description.trim() || null, is_debit: isDebit, parent_id: formData.parent_id };
      setAccounts(prev => [...prev, newAccount].sort((a, b) => a.code.localeCompare(b.code, undefined, { numeric: true })));
    }
    closeModal();
  }, [formData, editingAccount, closeModal, setAccounts]);

  const confirmDelete = useCallback(() => {
    if (showDeleteConfirm) {
      setAccounts(prev => prev.filter(a => a.id !== showDeleteConfirm.id));
      setShowDeleteConfirm(null);
    }
  }, [showDeleteConfirm, setAccounts]);

  const columns: ColumnDefinition<FinanceAccount>[] = [
    { key: 'code', header: 'Código', cellClassName: 'font-mono' },
    { key: 'name', header: 'Nombre de Cuenta', render: (acc) => <span style={{ paddingLeft: `${(acc.code.match(/\./g) || []).length * 1.5}rem` }} className="font-semibold">{acc.name}</span> },
    { key: 'type', header: 'Tipo' },
    { key: 'description', header: 'Descripción', render: (acc) => <span className="text-gray-600 italic truncate block max-w-sm" title={acc.description || ''}>{acc.description || 'N/A'}</span> },
    { key: 'is_active', header: 'Estado', render: (acc) => <span className={`px-2.5 py-0.5 inline-flex text-xs leading-5 font-semibold rounded-full ${acc.is_active ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>{acc.is_active ? 'Activa' : 'Inactiva'}</span> },
  ];

  return (
    <div className="space-y-4">
      <div className="flex justify-end">
        <Button onClick={openModalForCreate} variant="primary" leftIcon={<i className="fas fa-plus"></i>}>Añadir Cuenta</Button>
      </div>
      <Table<FinanceAccount> columns={columns} data={accounts} onEdit={openModalForEdit} onDelete={(acc) => setShowDeleteConfirm(acc)} isLoading={isLoading} emptyStateMessage="No hay cuentas definidas." rowKey="id" />
      <Modal isOpen={isModalOpen} onClose={closeModal} title={editingAccount ? 'Editar Cuenta' : 'Añadir Nueva Cuenta'} size="lg">
        <form onSubmit={(e) => { e.preventDefault(); handleSaveAccount(); }} className="space-y-5">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Input label="Código" id="code" name="code" value={formData.code} onChange={handleInputChange} required placeholder="Ej: 1.1.01" />
              <Input label="Nombre" id="name" name="name" value={formData.name} onChange={handleInputChange} required placeholder="Ej: Banco Principal" autoFocus />
            </div>
            <Select label="Tipo" id="type" name="type" value={formData.type} onChange={handleInputChange} options={accountTypeOptions} required placeholder="Seleccione un tipo" />
            <Select label="Cuenta Padre (Opcional)" id="parent_id" name="parent_id" value={formData.parent_id || ''} onChange={handleInputChange} options={[{value: '', label: 'Ninguna'}, ...parentAccountOptions]} placeholder="Seleccione si es sub-cuenta" />
            <Textarea label="Descripción" id="description" name="description" value={formData.description} onChange={handleInputChange} rows={3} />
            <div className="flex items-center"><input id="is_active" name="is_active" type="checkbox" checked={formData.is_active} onChange={handleInputChange} className="h-4 w-4" /><label htmlFor="is_active" className="ml-2">Cuenta activa</label></div>
            <div className="flex justify-end space-x-3"><Button type="button" variant="secondary" onClick={closeModal}>Cancelar</Button><Button type="submit">{editingAccount ? 'Guardar' : 'Crear'}</Button></div>
        </form>
      </Modal>
      <Modal isOpen={!!showDeleteConfirm} onClose={() => setShowDeleteConfirm(null)} title="Confirmar Eliminación" size="md" footer={<><Button variant="secondary" onClick={() => setShowDeleteConfirm(null)}>Cancelar</Button><Button variant="danger" onClick={confirmDelete}>Eliminar</Button></>}>
        <p>¿Seguro que quieres eliminar la cuenta <strong>"{showDeleteConfirm?.name}"</strong>?</p>
      </Modal>
    </div>
  );
};

const TransactionManager = ({ transactions, accounts }: { transactions: Transaction[], accounts: FinanceAccount[] }) => {
    const getAccountName = (accountId: string) => accounts.find(a => a.id === accountId)?.name || 'Desconocida';
    const columns: ColumnDefinition<Transaction>[] = [
        { key: 'date', header: 'Fecha' },
        { key: 'description', header: 'Descripción', render: (t) => <span className="truncate block max-w-sm" title={t.description}>{t.description}</span> },
        { key: 'amount', header: 'Monto', render: (t) => t.amount.toLocaleString('es-AR', { style: 'currency', currency: 'ARS' }), cellClassName: 'text-right font-mono font-semibold' },
        { key: 'debit_account_id', header: 'Débito (Destino)', render: (t) => getAccountName(t.debit_account_id) },
        { key: 'credit_account_id', header: 'Crédito (Origen)', render: (t) => getAccountName(t.credit_account_id) },
    ];
    return <Table<Transaction> columns={columns} data={transactions} isLoading={false} emptyStateMessage="No hay transacciones." rowKey="id" />;
}

const VoucherManager = ({ accounts, institutions, suppliers }: { accounts: FinanceAccount[], institutions: Institution[], suppliers: Supplier[] }) => {
  const [activeVoucherTab, setActiveVoucherTab] = useState<'income' | 'expense'>('income');
  const [incomeVouchers, setIncomeVouchers] = useState<IncomeVoucher[]>([]);
  const [expenseVouchers, setExpenseVouchers] = useState<ExpenseVoucher[]>([]);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Load all relevant data
  useEffect(() => {
    setIsLoading(true);
    try {
      const storedIncome = localStorage.getItem(INCOME_VOUCHERS_STORAGE_KEY);
      setIncomeVouchers(storedIncome ? JSON.parse(storedIncome) : []);
      const storedExpense = localStorage.getItem(EXPENSE_VOUCHERS_STORAGE_KEY);
      setExpenseVouchers(storedExpense ? JSON.parse(storedExpense) : []);
      const storedTransactions = localStorage.getItem(TRANSACTIONS_STORAGE_KEY);
      setTransactions(storedTransactions ? JSON.parse(storedTransactions) : []);
    } catch (e) { console.error(e) }
    finally { setIsLoading(false); }
  }, []);

  // Save all relevant data
  useEffect(() => {
    if(!isLoading) {
      localStorage.setItem(INCOME_VOUCHERS_STORAGE_KEY, JSON.stringify(incomeVouchers));
      localStorage.setItem(EXPENSE_VOUCHERS_STORAGE_KEY, JSON.stringify(expenseVouchers));
      localStorage.setItem(TRANSACTIONS_STORAGE_KEY, JSON.stringify(transactions));
    }
  }, [incomeVouchers, expenseVouchers, transactions, isLoading]);

  const tabButtonClasses = "px-4 py-2 text-sm font-medium rounded-md transition-colors focus:outline-none";
  const activeTabClasses = "bg-gray-200 text-gray-800 shadow-inner";
  const inactiveTabClasses = "text-gray-500 hover:text-gray-700 hover:bg-gray-100";
  
  const getNextVoucherNumber = (type: 'income' | 'expense') => {
      const existingNumbers = type === 'income' 
          ? incomeVouchers.map(v => v.voucherNumber) 
          : expenseVouchers.map(v => v.voucherNumber);
      const yearPrefix = new Date().getFullYear() * 10000;
      if (existingNumbers.length === 0) return yearPrefix + 1;
      const maxNumber = Math.max(...existingNumbers.filter(n => n.toString().startsWith(new Date().getFullYear().toString())));
      return maxNumber >= yearPrefix ? maxNumber + 1 : yearPrefix + 1;
  };
  
  const handleSaveIncome = (formData: IncomeVoucherFormData) => {
      const amount = parseFloat(formData.amount);
      const newTransaction: Transaction = {
          id: `txn_${Date.now()}`,
          date: formData.date,
          description: `Ingreso - ${formData.description}`,
          amount,
          debit_account_id: DEFAULT_CASH_ACCOUNT_ID,
          credit_account_id: formData.incomeAccountId!,
          related_entity_type: EntityType.INCOME_VOUCHER,
          notes: formData.notes
      };
      const newVoucher: IncomeVoucher = {
          id: `iv_${Date.now()}`,
          voucherNumber: getNextVoucherNumber('income'),
          date: formData.date,
          institutionId: formData.institutionId!,
          description: formData.description,
          amount,
          incomeAccountId: formData.incomeAccountId!,
          transactionId: newTransaction.id,
          notes: formData.notes,
      };
      newTransaction.related_entity_id = newVoucher.id;
      setTransactions(prev => [newTransaction, ...prev]);
      setIncomeVouchers(prev => [newVoucher, ...prev]);
  };
  
  const handleSaveExpense = (formData: ExpenseVoucherFormData) => {
      const amount = parseFloat(formData.amount);
      const supplierName = suppliers.find(s => s.id === formData.supplierId)?.name || 'N/A';
      const newTransaction: Transaction = {
          id: `txn_${Date.now()}`,
          date: formData.date,
          description: `Egreso a ${supplierName}: ${formData.description}`,
          amount,
          debit_account_id: formData.expenseAccountId!,
          credit_account_id: DEFAULT_CASH_ACCOUNT_ID,
          related_entity_type: EntityType.EXPENSE_VOUCHER,
          notes: formData.notes,
      };
       const newVoucher: ExpenseVoucher = {
          id: `ev_${Date.now()}`,
          voucherNumber: getNextVoucherNumber('expense'),
          date: formData.date,
          supplierId: formData.supplierId!,
          description: formData.description,
          amount,
          expenseAccountId: formData.expenseAccountId!,
          transactionId: newTransaction.id,
          notes: formData.notes,
      };
      newTransaction.related_entity_id = newVoucher.id;
      setTransactions(prev => [newTransaction, ...prev]);
      setExpenseVouchers(prev => [newVoucher, ...prev]);
  };

  const incomeAccounts = useMemo(() => accounts.filter(a => a.type === AccountType.INCOME && a.is_active).map(a => ({ value: a.id, label: `${a.code} - ${a.name}`})), [accounts]);
  const expenseAccounts = useMemo(() => accounts.filter(a => a.type === AccountType.EXPENSE && a.is_active).map(a => ({ value: a.id, label: `${a.code} - ${a.name}`})), [accounts]);
  const institutionOptions = useMemo(() => institutions.filter(i => i.is_approved).map(i => ({ value: i.id, label: i.name })), [institutions]);
  const supplierOptions = useMemo(() => suppliers.map(s => ({ value: s.id, label: s.name })), [suppliers]);

  return (
    <div className="space-y-4">
        <div className="bg-gray-100 p-1.5 rounded-lg flex space-x-2 max-w-sm">
            <button onClick={() => setActiveVoucherTab('income')} className={`${tabButtonClasses} ${activeVoucherTab === 'income' ? activeTabClasses : inactiveTabClasses}`}><i className="fas fa-arrow-down mr-2 text-green-500"></i>Ingresos</button>
            <button onClick={() => setActiveVoucherTab('expense')} className={`${tabButtonClasses} ${activeVoucherTab === 'expense' ? activeTabClasses : inactiveTabClasses}`}><i className="fas fa-arrow-up mr-2 text-red-500"></i>Egresos</button>
        </div>
        <div>
            {activeVoucherTab === 'income' && <IncomeVoucherManager vouchers={incomeVouchers} onSave={handleSaveIncome} incomeAccounts={incomeAccounts} institutions={institutionOptions} isLoading={isLoading} />}
            {activeVoucherTab === 'expense' && <ExpenseVoucherManager vouchers={expenseVouchers} onSave={handleSaveExpense} expenseAccounts={expenseAccounts} suppliers={supplierOptions} isLoading={isLoading} />}
        </div>
    </div>
  )
}

const IncomeVoucherManager = ({ vouchers, onSave, incomeAccounts, institutions, isLoading }: { vouchers: IncomeVoucher[], onSave: (data: IncomeVoucherFormData) => void, incomeAccounts: any[], institutions: any[], isLoading: boolean }) => {
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [formData, setFormData] = useState<IncomeVoucherFormData>({ date: new Date().toISOString().split('T')[0], institutionId: null, description: '', amount: '', incomeAccountId: null, notes: ''});
    const handleSave = () => {
        if(!formData.date || !formData.institutionId || !formData.description.trim() || !formData.amount || !formData.incomeAccountId) { alert("Todos los campos son obligatorios."); return; }
        if(parseFloat(formData.amount) <= 0) { alert("El monto debe ser positivo."); return; }
        onSave(formData);
        setIsModalOpen(false);
    }
    const columns: ColumnDefinition<IncomeVoucher>[] = [
        { key: 'voucherNumber', header: 'N°', render: v => `CI-${v.voucherNumber}`},
        { key: 'date', header: 'Fecha' },
        { key: 'institutionId', header: 'Recibido de', render: v => institutions.find(i => i.value === v.institutionId)?.label || 'Desconocido' },
        { key: 'description', header: 'Concepto' },
        { key: 'amount', header: 'Monto', render: v => v.amount.toLocaleString('es-AR', { style: 'currency', currency: 'ARS' }), cellClassName: 'text-right font-mono' },
    ];
    return (
      <div className="space-y-4">
        <div className="flex justify-end">
          <Button onClick={() => { setFormData({ date: new Date().toISOString().split('T')[0], institutionId: null, description: '', amount: '', incomeAccountId: null, notes: ''}); setIsModalOpen(true);}} leftIcon={<i className="fas fa-plus"></i>}>Nuevo Comp. de Ingreso</Button>
        </div>
        <Table<IncomeVoucher> columns={columns} data={vouchers} isLoading={isLoading} emptyStateMessage="No hay comprobantes de ingreso." rowKey="id" />
        <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title="Nuevo Comprobante de Ingreso" size="xl">
          <form onSubmit={e => { e.preventDefault(); handleSave(); }} className="space-y-4">
              <Input label="Fecha" name="date" type="date" value={formData.date} onChange={e => setFormData({...formData, date: e.target.value})} required/>
              <Select label="Recibido de (Institución)" name="institutionId" value={formData.institutionId || ''} onChange={e => setFormData({...formData, institutionId: e.target.value})} options={institutions} placeholder="Seleccionar..." required />
              <Input label="Concepto" name="description" value={formData.description} onChange={e => setFormData({...formData, description: e.target.value})} required placeholder="Ej: Cobro de inscripción a torneo"/>
              <Input label="Monto" name="amount" type="number" step="0.01" min="0.01" value={formData.amount} onChange={e => setFormData({...formData, amount: e.target.value})} required />
              <Select label="Cuenta de Ingreso (Crédito)" name="incomeAccountId" value={formData.incomeAccountId || ''} onChange={e => setFormData({...formData, incomeAccountId: e.target.value})} options={incomeAccounts} placeholder="Seleccionar cuenta de ingreso..." required />
              <Textarea label="Notas (opcional)" name="notes" value={formData.notes} onChange={e => setFormData({...formData, notes: e.target.value})} rows={2}/>
              <p className="text-xs text-gray-500 italic">Nota: La cuenta de débito se asignará automáticamente a 'Caja y Bancos'.</p>
              <div className="flex justify-end space-x-2"><Button type="button" variant="secondary" onClick={() => setIsModalOpen(false)}>Cancelar</Button><Button type="submit">Guardar</Button></div>
          </form>
        </Modal>
      </div>
    )
};

const ExpenseVoucherManager = ({ vouchers, onSave, expenseAccounts, suppliers, isLoading }: { vouchers: ExpenseVoucher[], onSave: (data: ExpenseVoucherFormData) => void, expenseAccounts: any[], suppliers: any[], isLoading: boolean }) => {
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [formData, setFormData] = useState<ExpenseVoucherFormData>({ date: new Date().toISOString().split('T')[0], supplierId: null, description: '', amount: '', expenseAccountId: null, notes: ''});
    const handleSave = () => {
        if(!formData.date || !formData.supplierId || !formData.description.trim() || !formData.amount || !formData.expenseAccountId) { alert("Todos los campos son obligatorios."); return; }
        if(parseFloat(formData.amount) <= 0) { alert("El monto debe ser positivo."); return; }
        onSave(formData);
        setIsModalOpen(false);
    }
    const columns: ColumnDefinition<ExpenseVoucher>[] = [
        { key: 'voucherNumber', header: 'N°', render: v => `CE-${v.voucherNumber}`},
        { key: 'date', header: 'Fecha' },
        { key: 'supplierId', header: 'Pagado a', render: v => suppliers.find(s => s.value === v.supplierId)?.label || 'Desconocido' },
        { key: 'description', header: 'Concepto' },
        { key: 'amount', header: 'Monto', render: v => v.amount.toLocaleString('es-AR', { style: 'currency', currency: 'ARS' }), cellClassName: 'text-right font-mono' },
    ];
    return (
        <div className="space-y-4">
            <div className="flex justify-end">
              <Button onClick={() => { setFormData({ date: new Date().toISOString().split('T')[0], supplierId: null, description: '', amount: '', expenseAccountId: null, notes: ''}); setIsModalOpen(true);}} leftIcon={<i className="fas fa-plus"></i>}>Nuevo Comp. de Egreso</Button>
            </div>
            <Table<ExpenseVoucher> columns={columns} data={vouchers} isLoading={isLoading} emptyStateMessage="No hay comprobantes de egreso." rowKey="id" />
            <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title="Nuevo Comprobante de Egreso" size="xl">
                <form onSubmit={e => { e.preventDefault(); handleSave(); }} className="space-y-4">
                  <Input label="Fecha" name="date" type="date" value={formData.date} onChange={e => setFormData({...formData, date: e.target.value})} required/>
                  <Select label="Pagado a (Proveedor)" name="supplierId" value={formData.supplierId || ''} onChange={e => setFormData({...formData, supplierId: e.target.value})} options={suppliers} placeholder="Seleccionar proveedor..." required />
                  <Input label="Concepto" name="description" value={formData.description} onChange={e => setFormData({...formData, description: e.target.value})} required placeholder="Ej: Pago de arbitraje partido N°12"/>
                  <Input label="Monto" name="amount" type="number" step="0.01" min="0.01" value={formData.amount} onChange={e => setFormData({...formData, amount: e.target.value})} required />
                  <Select label="Cuenta de Gasto (Débito)" name="expenseAccountId" value={formData.expenseAccountId || ''} onChange={e => setFormData({...formData, expenseAccountId: e.target.value})} options={expenseAccounts} placeholder="Seleccionar cuenta de gasto..." required />
                  <Textarea label="Notas (opcional)" name="notes" value={formData.notes} onChange={e => setFormData({...formData, notes: e.target.value})} rows={2}/>
                  <p className="text-xs text-gray-500 italic">Nota: La cuenta de crédito se asignará automáticamente a 'Caja y Bancos'.</p>
                  <div className="flex justify-end space-x-2"><Button type="button" variant="secondary" onClick={() => setIsModalOpen(false)}>Cancelar</Button><Button type="submit">Guardar</Button></div>
              </form>
            </Modal>
        </div>
    )
};
// #endregion

export const FinancialManager = () => {
  const [activeTab, setActiveTab] = useState<'vouchers' | 'transactions' | 'accounts'>('vouchers');
  const [accounts, setAccounts] = useState<FinanceAccount[]>([]);
  const [institutions, setInstitutions] = useState<Institution[]>([]);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [suppliers, setSuppliers] = useState<Supplier[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    setIsLoading(true);
    try {
      const storedAccounts = localStorage.getItem(FINANCE_ACCOUNTS_STORAGE_KEY);
      setAccounts(storedAccounts ? JSON.parse(storedAccounts) : MOCK_FINANCE_ACCOUNTS);
      if (!storedAccounts) localStorage.setItem(FINANCE_ACCOUNTS_STORAGE_KEY, JSON.stringify(MOCK_FINANCE_ACCOUNTS));
      
      const storedInstitutions = localStorage.getItem(INSTITUTIONS_STORAGE_KEY);
      setInstitutions(storedInstitutions ? JSON.parse(storedInstitutions) : []);
      
      const storedTransactions = localStorage.getItem(TRANSACTIONS_STORAGE_KEY);
      setTransactions(storedTransactions ? JSON.parse(storedTransactions) : []);

      const storedSuppliers = localStorage.getItem(SUPPLIERS_STORAGE_KEY);
      setSuppliers(storedSuppliers ? JSON.parse(storedSuppliers) : []);

    } catch (e) { console.error("Error loading data:", e); }
    finally { setIsLoading(false); }
  }, []);

  useEffect(() => {
    if (!isLoading) {
      localStorage.setItem(FINANCE_ACCOUNTS_STORAGE_KEY, JSON.stringify(accounts));
    }
  }, [accounts, isLoading]);

  const sortedAccounts = useMemo(() => accounts.sort((a, b) => a.code.localeCompare(b.code, undefined, { numeric: true })), [accounts]);
  const parentAccountOptions = useMemo(() => sortedAccounts.map(a => ({ value: a.id, label: `${a.code} - ${a.name}` })), [sortedAccounts]);
  const sortedTransactions = useMemo(() => transactions.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()), [transactions]);

  const tabButtonClasses = "px-4 py-2 text-sm font-medium rounded-t-lg transition-colors focus:outline-none";
  const activeTabClasses = "border-b-2 border-blue-600 text-blue-600 bg-blue-50";
  const inactiveTabClasses = "text-gray-500 hover:text-gray-700 hover:bg-gray-100";

  return (
    <div className="space-y-6 animate-fade-in-slow">
        <h1 className="text-2xl sm:text-3xl font-bold text-gray-800">Contabilidad y Finanzas</h1>
        <div className="border-b border-gray-200">
            <nav className="-mb-px flex space-x-2" aria-label="Tabs">
                 <button onClick={() => setActiveTab('vouchers')} className={`${tabButtonClasses} ${activeTab === 'vouchers' ? activeTabClasses : inactiveTabClasses}`}><i className="fas fa-file-invoice-dollar mr-2"></i>Comprobantes</button>
                 <button onClick={() => setActiveTab('transactions')} className={`${tabButtonClasses} ${activeTab === 'transactions' ? activeTabClasses : inactiveTabClasses}`}><i className="fas fa-exchange-alt mr-2"></i>Transacciones</button>
                 <button onClick={() => setActiveTab('accounts')} className={`${tabButtonClasses} ${activeTab === 'accounts' ? activeTabClasses : inactiveTabClasses}`}><i className="fas fa-book mr-2"></i>Plan de Cuentas</button>
            </nav>
        </div>
        <div className="mt-4">
            {activeTab === 'vouchers' && <VoucherManager accounts={sortedAccounts} institutions={institutions} suppliers={suppliers} />}
            {activeTab === 'transactions' && <TransactionManager transactions={sortedTransactions} accounts={sortedAccounts} />}
            {activeTab === 'accounts' && <AccountManager accounts={sortedAccounts} setAccounts={setAccounts} isLoading={isLoading} parentAccountOptions={parentAccountOptions}/>}
        </div>
         <style>{`.animate-fade-in-slow { animation: fade-in 0.5s ease-out; } @keyframes fade-in { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: translateY(0); } }`}</style>
    </div>
  );
};