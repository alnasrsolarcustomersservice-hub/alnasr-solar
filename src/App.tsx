import React from 'react';
import { useERPStore } from './store/erpStore';
import { Header, MenuBar, TabArea, StatusBar } from './components/Layout';
import { Login } from './views/Login';
import { Welcome } from './views/Welcome';
import { Accounts } from './views/Accounts';
import { Items } from './views/Items';
import { VoucherForm } from './views/VoucherForm';
import { InvoiceForm } from './views/InvoiceForm';
import { GenericList } from './views/GenericList';
import { Reports } from './views/Reports';
import { Settings } from './views/Settings';
import { Users } from './views/Users';
import { HRApp } from './views/HRApp';
import { JournalEntryForm } from './views/JournalEntryForm';
import { FixedAssetsApp } from './views/FixedAssetsApp';
import { PurchaseRequisitionsApp } from './views/PurchaseRequisitionsApp';
import { ReportsFinancial } from './views/ReportsFinancial';

export default function App() {
  const currentUser = useERPStore((state) => state.currentUser);

  if (!currentUser) {
    return <Login />;
  }

  const renderTabContent = (tab: any) => {
    switch (tab.type) {
      case 'welcome':
        return <Welcome />;
      case 'accounts':
        return <Accounts />;
      case 'items':
        return <Items />;
      case 'voucher':
        return <VoucherForm type={tab.params?.type || 'RCP'} />;
      case 'invoice':
        return <InvoiceForm type={tab.params?.type || 'SALES'} />;
      case 'customers':
        return <GenericList type="customers" title="👥 دليل العملاء" />;
      case 'suppliers':
        return <GenericList type="suppliers" title="🚚 دليل الموردين" />;
      case 'stores':
        return <GenericList type="stores" title="🏢 دليل المخازن" />;
      case 'groups':
        return <GenericList type="groups" title="🗂️ دليل المجموعات" />;
      case 'currencies':
        return <GenericList type="currencies" title="💰 دليل العملات" />;
      case 'users':
        return <Users />;
      case 'hr_employees':
        return <HRApp />;
      case 'journals':
        return <JournalEntryForm />;
      case 'fixed_assets':
        return <FixedAssetsApp />;
      case 'purchase_requests':
        return <PurchaseRequisitionsApp />;
      case 'reports_financial':
        return <ReportsFinancial />;
      case 'reports':
        return <Reports type={tab.params?.type} />;
      case 'settings':
        return <Settings />;
      default:
        return (
          <div className="p-8 text-center bg-white h-full">
            <h1 className="text-2xl font-bold text-slate-800 mb-4">{tab.title}</h1>
            <p className="text-slate-500">هذه الشاشة قيد التطوير حالياً...</p>
          </div>
        );
    }
  };

  return (
    <div className="h-screen flex flex-col font-sans overflow-hidden select-none" dir="rtl">
      <Header />
      <MenuBar />
      <TabArea>
        {(tab) => renderTabContent(tab)}
      </TabArea>
      <StatusBar />
    </div>
  );
}
