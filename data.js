/* Moon Pets demo: shared data for website + clinic dashboard (demo: saved in this browser). */
const MP = (() => {
  const AR = document.documentElement.lang === 'ar';
  const KEY = 'mp_appts', PKEY = 'mp_pets', VKEY = 'mp_v', VER = '2';
  const SERVICES = [
    { id: 'checkup', en: 'Diagnosis & treatment', ar: 'التشخيص والعلاج' },
    { id: 'vaccine', en: 'Vaccination & prevention', ar: 'التطعيم والوقاية' },
    { id: 'surgery', en: 'Surgery', ar: 'الجراحة' },
    { id: 'grooming', en: 'Grooming', ar: 'جرومينج' },
    { id: 'hotel', en: 'Pet hotel', ar: 'فندق الحيوانات' },
    { id: 'microchip', en: 'Microchipping', ar: 'تركيب شريحة' },
    { id: 'lab', en: 'Lab tests', ar: 'تحاليل' },
    { id: 'followup', en: 'Follow-up', ar: 'متابعة' },
    { id: 'urgent', en: 'Urgent case', ar: 'حالة عاجلة' }
  ];
  const PETS = [{ id: 'cat', en: 'Cat', ar: 'قطة' }, { id: 'dog', en: 'Dog', ar: 'كلب' }, { id: 'bird', en: 'Bird', ar: 'طائر' }, { id: 'other', en: 'Other', ar: 'أخرى' }];
  const STATUS = {
    New: { en: 'New', ar: 'جديد', c: '#b7791f', bg: '#fdf3e1' },
    Confirmed: { en: 'Confirmed', ar: 'مؤكد', c: '#2f6f4f', bg: '#e6f4ec' },
    Done: { en: 'Done', ar: 'تم', c: '#5b6470', bg: '#eef0f3' },
    'No-show': { en: 'No-show', ar: 'لم يحضر', c: '#b42318', bg: '#fdecea' }
  };
  const L = o => (o ? (AR ? o.ar : o.en) : '');
  const sv = id => SERVICES.find(s => s.id === id);
  const pt = id => PETS.find(s => s.id === id);
  const iso = d => new Date(d.getTime() - d.getTimezoneOffset() * 6e4).toISOString().slice(0, 10);
  const day = n => iso(new Date(Date.now() + n * 864e5));
  const SLOTS = []; for (let h = 12; h < 23; h += .5) SLOTS.push(`${String(Math.floor(h)).padStart(2, '0')}:${h % 1 ? '30' : '00'}`);
  const t12 = t => { const [h, m] = t.split(':').map(Number); return `${h % 12 || 12}:${String(m).padStart(2, '0')} ${AR ? (h >= 12 ? 'م' : 'ص') : (h >= 12 ? 'PM' : 'AM')}`; };
  const niceDay = d => new Date(d + 'T12:00').toLocaleDateString(AR ? 'ar-EG' : 'en-GB', { weekday: 'short', day: 'numeric', month: 'short' });
  const waNum = p => { let d = String(p).replace(/\D/g, ''); if (d.startsWith('0')) d = '20' + d.slice(1); return d; };
  const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  function seed() {
    const S = [
      ['Nour Hassan', '01002223344', 'Luna', 'cat', ['vaccine'], 0, '13:00', 'Confirmed'],
      ['Karim Adel', '01223334455', 'Rocky', 'dog', ['checkup'], 0, '15:30', 'New'],
      ['Mai Samir', '01114445566', 'Simba', 'cat', ['grooming', 'lab'], 0, '18:00', 'Confirmed'],
      ['Omar Fathy', '01095556677', 'Max', 'dog', ['followup'], 0, '20:30', 'New'],
      ['Salma Ali', '01276667788', 'Mishmish', 'cat', ['checkup'], 1, '14:00', 'New'],
      ['Youssef Nabil', '01067778899', 'Bella', 'dog', ['vaccine'], 2, '17:00', 'Confirmed'],
      ['Nour Hassan', '01002223344', 'Luna', 'cat', ['checkup'], -30, '13:00', 'Done'],
      ['Karim Adel', '01223334455', 'Rocky', 'dog', ['vaccine'], -340, '16:00', 'Done'],
      ['Hana Mostafa', '01158889900', 'Coco', 'cat', ['vaccine'], -355, '19:00', 'Done'],
      ['Mai Samir', '01114445566', 'Simba', 'cat', ['grooming'], -60, '18:00', 'Done'],
      ['Dina Kamal', '01106778899', 'Oscar', 'dog', ['checkup'], -3, '21:00', 'No-show']
    ];
    let id = 1;
    localStorage.setItem(KEY, JSON.stringify(S.map(r => ({ id: id++, owner: r[0], phone: r[1], pet: r[2], kind: r[3], services: r[4], date: day(r[5]), time: r[6], status: r[7], note: '', src: 'Phone' }))));
    // pet records: next vaccine due
    localStorage.setItem(PKEY, JSON.stringify({
      '201002223344|Luna': { breed: 'Persian', age: '2 years', vaxDue: day(25), notes: 'Shy with strangers. Indoor cat.' },
      '201223334455|Rocky': { breed: 'German Shepherd', age: '4 years', vaxDue: day(5), notes: 'Allergic to chicken-based food.' },
      '201158889900|Coco': { breed: 'Siamese', age: '1 year', vaxDue: day(-2), notes: '' },
      '201114445566|Simba': { breed: 'Scottish Fold', age: '3 years', vaxDue: day(120), notes: 'Gets stressed in carrier, use calm room.' }
    }));
    localStorage.setItem(VKEY, VER);
  }
  if (localStorage.getItem(VKEY) !== VER) seed();
  const all = () => JSON.parse(localStorage.getItem(KEY) || '[]');
  const save = A => localStorage.setItem(KEY, JSON.stringify(A));
  const pets = () => JSON.parse(localStorage.getItem(PKEY) || '{}');
  const savePets = P => localStorage.setItem(PKEY, JSON.stringify(P));
  function add(b) { const A = all(); b.id = Date.now(); b.created = new Date().toISOString(); b.status = b.status || 'New'; A.push(b); save(A); return b; }
  const taken = (date, time) => all().filter(a => a.date === date && a.time === time && a.status !== 'No-show').length;
  return { AR, SERVICES, PETS, STATUS, SLOTS, CAP: 2, L, sv, pt, iso, day, t12, niceDay, waNum, esc, all, save, pets, savePets, add, taken };
})();
