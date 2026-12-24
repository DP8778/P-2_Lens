import {fireEvent,render,screen} from '@testing-library/react';
import RevenueHistory from '@/components/company/RevenueHistory';
import AvastFinancialOverview from '@/app/[lang]/markets/avast/AvastFinancialOverview';
import AvastBalanceSheet from '@/app/[lang]/markets/avast/AvastBalanceSheet';
import {avastResearch as a} from '@/lib/finance/avast-research';
import {rohlikRevenue,rohlikRevenueBreakdown2025} from '@/lib/finance/rohlik-research';
it('does not imply a geographic breakdown for an undocumented year',()=>{
 render(<RevenueHistory title="Tržby" currency="EUR" defaultYear={2025} period="30. dubna" points={rohlikRevenue.map(p=>({year:p.endYear,total:p.millionEur,evidence:p.evidence,regions:p.endYear===2025?rohlikRevenueBreakdown2025.byRegion:undefined}))} note="" sources={[]}/>);
 expect(screen.getByText('60,5 %')).toBeVisible();
 fireEvent.click(screen.getByRole('button',{name:/2023:/}));
 expect(screen.getByText(/Pro tento rok je doložena/)).toBeVisible();
 expect(screen.queryByText('60,5 %')).not.toBeInTheDocument();
});
it('exposes Avast cost details in both views and keeps the historical period visible',()=>{
 render(<AvastFinancialOverview/>);
 expect(screen.getByText(/Historický profil samostatného Avastu/)).toBeVisible();
 fireEvent.click(screen.getByRole('button',{name:/Náklady na služby/}));
 expect(screen.getByText('Provize a platební poplatky')).toBeVisible();
 fireEvent.click(screen.getByRole('button',{name:/Typ grafu/}));
 fireEvent.click(screen.getByRole('menuitemradio',{name:'Od tržeb k výsledku'}));
 fireEvent.click(screen.getByRole('button',{name:/Provozní náklady:.*Zobrazit detail/}));
 expect(screen.getByText('Výzkum a vývoj')).toBeVisible();
 expect(screen.getByText('397,0 mil. USD')).toBeVisible();
});
it('switches Avast audited balance dates without conflating deferred revenue with debt',()=>{
 render(<AvastBalanceSheet/>);
 expect(screen.getByText('838,4')).toBeVisible();
 expect(screen.getByText('503,6')).toBeVisible();
 fireEvent.click(screen.getByRole('button',{name:'2020'}));
 expect(screen.getByText('898,5')).toBeVisible();
 expect(screen.getByText('496,5')).toBeVisible();
});
it.each(a.balance)('reconciles all Avast balance categories in $year',b=>{
 expect(b.goodwill+b.otherNonCurrentAssets+b.receivables+b.otherCurrentAssets+b.cash).toBeCloseTo(b.assets,1);
 expect(b.loans+b.leases+b.deferredRevenue+b.tradeOtherPayables+b.otherLiabilities).toBeCloseTo(b.liabilities,1);
 expect(b.liabilities+b.equity).toBeCloseTo(b.assets,1);
 expect(b.loans+b.leases-b.cash).toBeCloseTo(b.netDebt,1);
});
it('reconciles the Avast income flow including the positive non-operating contribution',()=>{
 const s=a.income[0];
 expect(a.revenueStreams2021.reduce((sum,r)=>sum+r.value,0)).toBeCloseTo(s.revenue,1);
 expect(s.revenue-s.costOfRevenue).toBeCloseTo(s.grossProfit,1);
 expect(s.grossProfit-s.salesMarketing-s.researchDevelopment-s.generalAdministrative).toBeCloseTo(s.operatingProfit,1);
 expect(s.operatingProfit+s.disposalGain+s.interestIncome-s.interestExpense+s.otherFinanceNet-s.tax).toBeCloseTo(s.netIncome,1);
});
