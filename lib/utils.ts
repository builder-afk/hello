export function getWhatsAppLink(phone: string, message: string): string {
  const cleanPhone = phone.replace(/[^0-9]/g, '');
  const encodedMsg = encodeURIComponent(message);
  const formattedPhone = cleanPhone.startsWith('91') || cleanPhone.length > 10 ? cleanPhone : '91' + cleanPhone;
  return `https://wa.me/${formattedPhone}?text=${encodedMsg}`;
}

export function formatDate(dateString: string): string {
  try {
    const d = new Date(dateString);
    return d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
  } catch {
    return dateString;
  }
}

export function getDaysUntil(dateString: string): number {
  if (!dateString) return 0;
  return Math.ceil((new Date(dateString).getTime() - new Date().getTime()) / 86400000);
}

export function getDaysSince(dateString: string): number {
  if (!dateString) return 999;
  return Math.floor((new Date().getTime() - new Date(dateString).getTime()) / 86400000);
}

export function generateUpiPaymentLink(params: {
  upiId: string;
  payeeName: string;
  amount: number;
  note: string;
}): string {
  const { upiId, payeeName, amount, note } = params;
  return `upi://pay?pa=${encodeURIComponent(upiId)}&pn=${encodeURIComponent(payeeName)}&am=${amount}&cu=INR&tn=${encodeURIComponent(note)}`;
}

export function generateCardPaymentLink(params: {
  baseUrl?: string;
  memberId: string;
  amount: number;
  planName: string;
  memberName: string;
}): string {
  const base = params.baseUrl || 'https://pay.petalyx.gym/renew';
  return `${base}?mid=${encodeURIComponent(params.memberId)}&amt=${params.amount}&plan=${encodeURIComponent(params.planName)}&name=${encodeURIComponent(params.memberName)}`;
}

export function getRenewalWhatsAppTemplate(
  stage: '7-Day' | '3-Day' | '1-Day' | 'Expired',
  member: { memberName: string; planName: string; endDate: string; amountPaid: number; id: string },
  gym: { name: string; upiId?: string; cardCheckoutUrl?: string }
): string {
  const gymName = gym.name || 'Petalyx Gym';
  const upiId = gym.upiId || 'petalyx.fitness@okhdfcbank';
  const expiry = formatDate(member.endDate);
  const upi = generateUpiPaymentLink({
    upiId,
    payeeName: gymName,
    amount: member.amountPaid,
    note: `Renewal ${member.planName} - ${member.memberName}`
  });
  const card = generateCardPaymentLink({
    baseUrl: gym.cardCheckoutUrl,
    memberId: member.id,
    amount: member.amountPaid,
    planName: member.planName,
    memberName: member.memberName
  });

  if (stage === '1-Day') {
    return `🚨 *FINAL NOTICE — MEMBERSHIP EXPIRES TOMORROW* 🚨\n\nHi ${member.memberName}! 👋\nYour *${member.planName}* at ${gymName} expires *TOMORROW (${expiry})*.\n\nBiometric turnstile access will automatically pause at midnight.\n\nRenew in under 30 seconds with 1-click:\n\n⚡ *Instant UPI Payment (GPay / PhonePe / Paytm):*\n${upi}\n\n💳 *Debit/Credit Card & Netbanking Portal:*\n${card}\n\nAmount: *₹${member.amountPaid.toLocaleString('en-IN')}*\n\nSee you on the floor tomorrow! 💪🔥`;
  }

  if (stage === '3-Day') {
    return `⏳ *URGENT RENEWAL REMINDER* ⏳\n\nHi ${member.memberName}! 👋\nOnly *3 days left* on your *${member.planName}* at ${gymName} (expires on *${expiry}*).\n\nKeep your workout momentum and locker access without interruption!\n\n⚡ *1-Click Instant UPI Payment:*\n${upi}\n\n💳 *Card & Netbanking Checkout:*\n${card}\n\nRenewal Fee: *₹${member.amountPaid.toLocaleString('en-IN')}*\n\nReply here if you need any assistance with plan upgrades! 🏋️`;
  }

  if (stage === '7-Day') {
    return `👋 Hi ${member.memberName}!\nFriendly reminder from ${gymName}:\n\nYour *${member.planName}* is due for renewal in 7 days on *${expiry}*.\n\nRenew early today to lock in your current membership rates & uninterrupted turnstile entry:\n\n⚡ *1-Click UPI Payment:*\n${upi}\n\n💳 *Online Card Payment:*\n${card}\n\nFee: *₹${member.amountPaid.toLocaleString('en-IN')}*\n\nKeep crushing your fitness streak! 💪`;
  }

  // Expired / Winback
  return `Hi ${member.memberName}! We miss having you at ${gymName}! ❤️\n\nYour *${member.planName}* expired on *${expiry}*.\n\n🎉 *Special Winback Perk:* Renew this week and receive *7 BONUS DAYS* added to your plan free!\n\n⚡ *1-Click UPI Reactivation:*\n${upi}\n\n💳 *Card Payment Portal:*\n${card}\n\nWe're holding your favorite locker until Sunday. Hope to see you back crushing workouts! 💥`;
}

export function getReengagementWhatsAppTemplate(
  member: { memberName: string; trainerAssigned?: string; lastVisitDate?: string },
  gym: { name: string }
): string {
  const gymName = gym.name || 'Petalyx Gym';
  const trainer = member.trainerAssigned || 'Coach Vikram';
  const inactiveDays = getDaysSince(member.lastVisitDate || '');
  return `Hey ${member.memberName}! 👋\nIt's ${trainer} from ${gymName}.\n\nWe noticed you haven't checked in for *${inactiveDays} days*! We miss seeing you crush your sessions 💪\n\nIs everything alright with your routine or schedule? If you're feeling stuck, let's do a complimentary 1-on-1 workout refresh and form-check session this week.\n\nWhen can we expect you back? 🏋️‍♂️🔥`;
}

export function getCampaignTemplate(
  type: 'promotion' | 'holiday' | 'referral' | 'announcement',
  gym: { name: string }
): string {
  const gymName = gym.name || 'Petalyx Gym';

  if (type === 'promotion') {
    return `🎉 *SPECIAL OFFER* 🎉\n\nExclusive deal for ${gymName} members!\n\n📢 [Insert your offer details here]\n\n✨ Limited time offer!\n⏰ Valid till: [Insert date]\n\nReply or visit the front desk to claim this offer!\n\nStay strong, stay fit! 💪🔥`;
  }

  if (type === 'holiday') {
    return `🎊 *HOLIDAY NOTICE* 🎊\n\nDear ${gymName} member,\n\n📅 We will be closed on [Insert holiday date(s)]\n📍 Normal operations resume on [Insert reopening date]\n\nWishing you and your family a wonderful holiday!\n\nSee you back at the gym soon! 🏋️‍♂️✨`;
  }

  if (type === 'referral') {
    return `🎁 *REFER A FRIEND, GET REWARDED* 🎁\n\nHi there! 💪\n\nShare the fitness journey with friends and earn rewards!\n\n👥 For every friend who joins ${gymName}:\n✅ You get [Insert reward, e.g., 1 month FREE]\n✅ Your friend gets [Insert friend reward]\n\n📲 Share this message or bring them to the front desk!\n\nLet's build a stronger community together! 🏆`;
  }

  return `📢 *IMPORTANT ANNOUNCEMENT* 📢\n\nDear ${gymName} member,\n\n[Insert your announcement details here]\n\nFor any questions, contact us at [Insert contact info]\n\nThank you for being part of our fitness family! 💪`;
}

