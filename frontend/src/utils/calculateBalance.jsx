export function calculateBalances(group) {
  const balances = {};

  // Inisialisasi semua member dengan balance 0
  group.members.forEach(member => {
    balances[member] = 0;
  });

  group.expenses.forEach(expense => {
    const splitAmount = expense.amount / expense.splitBetween.length;

    // Yang bayar, balance-nya nambah (dia "piutang")
    balances[expense.paidBy] += expense.amount;

    // Semua yang ikut split, balance-nya berkurang sesuai porsi
    expense.splitBetween.forEach(person => {
      balances[person] -= splitAmount;
    });
  });

  return balances;
}

// Ubah balance jadi daftar "siapa harus bayar ke siapa"
export function simplifyDebts(balances) {
  const creditors = []; // yang harus nerima uang (balance positif)
  const debtors = [];   // yang harus bayar (balance negatif)

  Object.entries(balances).forEach(([person, balance]) => {
    if (balance > 0.01) creditors.push({ person, amount: balance });
    else if (balance < -0.01) debtors.push({ person, amount: -balance });
  });

  const transactions = [];
  let i = 0, j = 0;

  while (i < debtors.length && j < creditors.length) {
    const debtor = debtors[i];
    const creditor = creditors[j];
    const amount = Math.min(debtor.amount, creditor.amount);

    transactions.push({
      from: debtor.person,
      to: creditor.person,
      amount: Math.round(amount)
    });

    debtor.amount -= amount;
    creditor.amount -= amount;

    if (debtor.amount < 0.01) i++;
    if (creditor.amount < 0.01) j++;
  }

  return transactions;
}