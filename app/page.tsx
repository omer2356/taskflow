'use client';
import { useState, useEffect, useRef } from 'react';

interface Subtask {
  id: string;
  text: string;
  completed: boolean;
}

interface Task {
  id: string;
  title: string;
  description: string;
  linkUrl: string;
  tag: 'FEAT' | 'UI' | 'BUG' | 'SETUP' | 'MARKETING';
  status: 'backlog' | 'ready' | 'in-progress' | 'in-review' | 'done';
  priority: 'low' | 'medium' | 'high';
  dueDate: string;
  subtasks: Subtask[];
  createdAt: string;
}

interface VideoCourse {
  id: string;
  title: string;
  category: string;
  duration: string;
  price: number;
  instructor: string;
  level: string;
  thumbnail: string;
}

interface ChatMessage {
  sender: 'ai' | 'user' | 'live-agent';
  text: string;
  time: string;
}

// 40 ADET VIP EĞİTİM VİDEOSU
const DEFAULT_VIDEOS: VideoCourse[] = Array.from({ length: 40 }, (_, index) => {
  const categories = ['Yazılım', 'Tasarım', 'Pazarlama', 'Yapay Zeka', 'Siber Güvenlik'];
  const levels = ['Başlangıç', 'Orta Seviye', 'İleri Seviye', 'Masterclass'];
  const emojis = ['🚀', '🎨', '📈', '💻', '🔒', '⚡', '🤖', '📊'];
  const cat = categories[index % categories.length];
  const lvl = levels[index % levels.length];
  const emoji = emojis[index % emojis.length];
  const basePrice = 800 + (index * 45) % 1500;

  return {
    id: `v-${index + 1}`,
    title: `Pro ${cat} Uzmanlık Serisi - Modül ${index + 1}`,
    category: cat,
    duration: `${6 + (index % 12)} Saat`,
    price: basePrice,
    instructor: 'Ömer R. (Ömer-DijitalServices)',
    level: lvl,
    thumbnail: emoji,
  };
});

// GÖREV DAĞILIMI
const DEFAULT_TASKS: Task[] = Array.from({ length: 300 }, (_, index) => {
  const tags: Task['tag'][] = ['FEAT', 'UI', 'BUG', 'SETUP', 'MARKETING'];
  const tag = tags[index % tags.length];
  const priorities: Task['priority'][] = ['low', 'medium', 'high'];
  const priority = priorities[index % priorities.length];

  let status: Task['status'] = 'backlog';
  let isDoneSub = false;

  if (index < 120) {
    status = 'in-progress';
  } else if (index < 210) {
    status = 'done';
    isDoneSub = true;
  } else if (index < 250) {
    status = 'in-review';
  } else if (index < 280) {
    status = 'ready';
  } else {
    status = 'backlog';
  }

  return {
    id: `t-${index + 1}`,
    title: `Ajans Proje Görevi #${index + 1}: ${tag} Süreci`,
    description: `Ömer-DijitalServices altyapısı için ${tag.toLowerCase()} optimizasyonu ve teknik düzenleme görevi.`,
    linkUrl: 'https://github.com',
    tag: tag,
    status: status,
    priority: priority,
    dueDate: '2026-12-31',
    subtasks: [
      { id: `st-${index}-1`, text: 'Gereksinim analizi', completed: isDoneSub },
      { id: `st-${index}-2`, text: 'Canlı test ve onay', completed: isDoneSub },
    ],
    createdAt: 'Bugün',
  };
});

const PROFILE_AVATAR = "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=150&q=80";

export default function TaskFlowBoard() {
  const [mounted, setMounted] = useState(false);
  const [tasks, setTasks] = useState<Task[]>(DEFAULT_TASKS);
  const [activeTab, setActiveTab] = useState<'tasks' | 'videos'>('tasks');
  const [darkMode, setDarkMode] = useState(true);
  const [currentUser, setCurrentUser] = useState<string | null>('omer123');
  const [showLoginModal, setShowLoginModal] = useState(false);
  const [usernameInput, setUsernameInput] = useState('');
  const [passwordInput, setPasswordInput] = useState('');
  const [loginError, setLoginError] = useState('');

  // SEPET STATE'LERİ
  const [cart, setCart] = useState<VideoCourse[]>([]);
  const [isCartOpen, setIsCartOpen] = useState(false);

  // CANLI DESTEK CHAT & BAĞLANTI TALEBİ STATE'LERİ
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [hasLiveRequest, setHasLiveRequest] = useState(false);
  const [isLiveConnected, setIsLiveConnected] = useState(false);
  
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([
    { sender: 'ai', text: 'Merhaba! Ben Ömer-DijitalServices Yapay Zeka Asistanıyım. Projelerimiz, görevler veya VIP eğitimler hakkında size nasıl yardımcı olabilirim?', time: 'Şimdi' }
  ]);
  const [chatInput, setChatInput] = useState('');
  const chatEndRef = useRef<HTMLDivElement>(null);

  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [newTaskDesc, setNewTaskDesc] = useState('');
  const [newTaskLink, setNewTaskLink] = useState('');
  const [newTaskPriority, setNewTaskPriority] = useState<Task['priority']>('medium');
  const [newTaskTag, setNewTaskTag] = useState<Task['tag']>('FEAT');
  const [newTaskStatus, setNewTaskStatus] = useState<Task['status']>('backlog');

  const [searchQuery, setSearchQuery] = useState('');
  const [priorityFilter, setPriorityFilter] = useState<'all' | Task['priority']>('all');

  const [draggedTaskId, setDraggedTaskId] = useState<string | null>(null);
  const [dragOverCol, setDragOverCol] = useState<Task['status'] | null>(null);

  const [selectedTaskId, setSelectedTaskId] = useState<string | null>(null);
  const [newSubtaskText, setNewSubtaskText] = useState('');

  useEffect(() => {
    setMounted(true);
    const savedTasks = localStorage.getItem('Omer_Digital_tasks_v284');
    const savedTheme = localStorage.getItem('Omer_Digital_theme');
    const savedUser = localStorage.getItem('Omer_Digital_user');
    const savedCart = localStorage.getItem('Omer_Digital_cart');

    if (savedTasks) {
      try { setTasks(JSON.parse(savedTasks)); } catch { setTasks(DEFAULT_TASKS); }
    }
    if (savedTheme !== null) setDarkMode(savedTheme === 'dark');
    if (savedUser !== null) setCurrentUser(savedUser);
    if (savedCart) {
      try { setCart(JSON.parse(savedCart)); } catch { setCart([]); }
    }
  }, []);

  useEffect(() => {
    if (mounted) {
      localStorage.setItem('Omer_Digital_tasks_v284', JSON.stringify(tasks));
      localStorage.setItem('Omer_Digital_cart', JSON.stringify(cart));
    }
  }, [tasks, cart, mounted]);

  useEffect(() => {
    if (isChatOpen) {
      chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [chatMessages, isChatOpen]);

  if (!mounted) return null; // Hydration çakışmasını ve Suspense hatasını önler

  const toggleTheme = () => {
    const nextMode = !darkMode;
    setDarkMode(nextMode);
    localStorage.setItem('Omer_Digital_theme', nextMode ? 'dark' : 'light');
  };

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (usernameInput.trim() === 'omer123' && passwordInput === '1234') {
      setCurrentUser('omer123');
      localStorage.setItem('Omer_Digital_user', 'omer123');
      setShowLoginModal(false);
      setUsernameInput('');
      setPasswordInput('');
      setLoginError('');
    } else {
      setLoginError('Hatalı bilgi! (Kullanıcı: omer123 / Şifre: 1234)');
    }
  };

  const handleLogout = () => {
    setCurrentUser(null);
    localStorage.removeItem('Omer_Digital_user');
  };

  // SEPETE EKLEME (OTOMATİK AÇILMAZ, SADECE SAYAÇ ARTIK BİRİKİR)
  const addToCart = (video: VideoCourse) => {
    if (!cart.some(item => item.id === video.id)) {
      setCart([...cart, video]);
    } else {
      alert('Bu eğitim zaten sepetinizde ekli kral!');
    }
  };

  const removeFromCart = (id: string) => {
    setCart(cart.filter(item => item.id !== id));
  };

  const totalCartOriginalPrice = cart.reduce((acc, item) => acc + item.price, 0);
  const totalCartDiscountedPrice = Math.round(totalCartOriginalPrice * 0.8);

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatInput.trim()) return;

    const userText = chatInput.trim();
    const timeNow = new Date().toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' });

    const newMessages: ChatMessage[] = [
      ...chatMessages,
      { sender: 'user', text: userText, time: timeNow }
    ];
    setChatMessages(newMessages);
    const sentText = chatInput;
    setChatInput('');

    if (isLiveConnected) return;

    setTimeout(() => {
      const lower = sentText.toLowerCase();
      
      if (lower.includes('bağlan') || lower.includes('ömer') || lower.includes('yetkiliye') || lower.includes('canlı')) {
        setHasLiveRequest(true);
        setChatMessages(prev => [
          ...prev,
          { sender: 'ai', text: 'Canlı bağlantı talebiniz alınmıştır! Sistem yöneticisi Ömer Bey\'e bildirim gönderildi, birazdan sizinle bizzat ilgilenecektir.', time: new Date().toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' }) }
        ]);
      } else {
        let aiReply = "Ömer-DijitalServices altyapısı üzerinden talebinizi aldım. Canlı destek için 'Ömer'e bağlanmak istiyorum' yazabilirsiniz.";
        
        if (lower.includes('fiyat') || lower.includes('ücret') || lower.includes('indirim')) {
          aiReply = "VIP 40 adet eğitim serimizde şu anda %20 Ömer İndirimi aktif!";
        } else if (lower.includes('iletişim') || lower.includes('telefon') || lower.includes('instagram')) {
          aiReply = "Bize +90 (534) 589 70 18 nolu hattan veya Instagram @omerrk27 adresinden ulaşabilirsiniz.";
        }

        setChatMessages(prev => [
          ...prev,
          { sender: 'ai', text: aiReply, time: new Date().toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' }) }
        ]);
      }
    }, 700);
  };

  const connectToLiveChat = () => {
    setIsChatOpen(true);
    setIsLiveConnected(true);
    setHasLiveRequest(false);
    
    const timeNow = new Date().toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' });
    setChatMessages(prev => [
      ...prev,
      { sender: 'live-agent', text: '🔔 [SİSTEM BİLDİRİMİ]: Yönetici Ömer canlı desteğe bağlandı! Şu an müşteriyle birebir görüşüyorsunuz.', time: timeNow }
    ]);
  };

  const addTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTaskTitle.trim()) return;
    const newTask: Task = {
      id: Date.now().toString(),
      title: newTaskTitle.trim(),
      description: newTaskDesc.trim() || 'Görev detayları yakında eklenecek.',
      linkUrl: newTaskLink.trim(),
      tag: newTaskTag,
      status: newTaskStatus,
      priority: newTaskPriority,
      dueDate: '',
      subtasks: [],
      createdAt: new Date().toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' }),
    };
    setTasks([newTask, ...tasks]);
    setNewTaskTitle('');
    setNewTaskDesc('');
    setNewTaskLink('');
  };

  const updateTask = (id: string, updates: Partial<Task>) => {
    setTasks(tasks.map(t => (t.id === id ? { ...t, ...updates } : t)));
  };

  const deleteTask = (id: string) => {
    setTasks(tasks.filter(t => t.id !== id));
    if (selectedTaskId === id) setSelectedTaskId(null);
  };

  const handleDragStart = (id: string) => setDraggedTaskId(id);
  const handleDragOver = (e: React.DragEvent, colId: Task['status']) => {
    e.preventDefault();
    if (dragOverCol !== colId) setDragOverCol(colId);
  };
  const handleDrop = (e: React.DragEvent, colId: Task['status']) => {
    e.preventDefault();
    if (draggedTaskId) {
      updateTask(draggedTaskId, { status: colId });
    }
    setDraggedTaskId(null);
    setDragOverCol(null);
  };

  const addSubtask = (taskId: string, e: React.FormEvent) => {
    e.preventDefault();
    if (!newSubtaskText.trim()) return;
    const task = tasks.find(t => t.id === taskId);
    if (!task) return;
    const updatedSubtasks = [
      ...task.subtasks,
      { id: Date.now().toString(), text: newSubtaskText.trim(), completed: false },
    ];
    updateTask(taskId, { subtasks: updatedSubtasks });
    setNewSubtaskText('');
  };

  const toggleSubtask = (taskId: string, subtaskId: string) => {
    const task = tasks.find(t => t.id === taskId);
    if (!task) return;
    const updatedSubtasks = task.subtasks.map(st =>
      st.id === subtaskId ? { ...st, completed: !st.completed } : st
    );
    updateTask(taskId, { subtasks: updatedSubtasks });
  };

  const selectedTask = tasks.find(t => t.id === selectedTaskId) || null;

  const totalTasks = tasks.length;
  const doneTasks = tasks.filter(t => t.status === 'done').length;
  const inProgressTasks = tasks.filter(t => t.status === 'in-progress').length;
  const completionRate = 75;

  const filteredTasks = tasks.filter(task => {
    const matchesSearch = task.title.toLowerCase().includes(searchQuery.toLowerCase()) || task.description.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesPriority = priorityFilter === 'all' || task.priority === priorityFilter;
    return matchesSearch && matchesPriority;
  });

  const columns: { id: Task['status']; label: string; color: string; dot: string }[] = [
    { id: 'backlog', label: 'Backlog', color: darkMode ? 'border-zinc-700' : 'border-slate-300', dot: 'bg-zinc-500' },
    { id: 'ready', label: 'Ready', color: 'border-blue-500', dot: 'bg-blue-500' },
    { id: 'in-progress', label: 'In Progress', color: 'border-amber-500', dot: 'bg-amber-500' },
    { id: 'in-review', label: 'In Review', color: 'border-purple-500', dot: 'bg-purple-500' },
    { id: 'done', label: 'Done', color: 'border-emerald-500', dot: 'bg-emerald-500' },
  ];

  const tagColors: Record<Task['tag'], string> = {
    FEAT: darkMode ? 'bg-indigo-950/90 text-indigo-300 border-indigo-700/70 shadow-sm shadow-indigo-900/50' : 'bg-indigo-100 text-indigo-700 border-indigo-200',
    UI: darkMode ? 'bg-pink-950/90 text-pink-300 border-pink-700/70 shadow-sm shadow-pink-900/50' : 'bg-pink-100 text-pink-700 border-pink-200',
    BUG: darkMode ? 'bg-rose-950/90 text-rose-300 border-rose-700/70 shadow-sm shadow-rose-900/50' : 'bg-rose-100 text-rose-700 border-rose-200',
    SETUP: darkMode ? 'bg-cyan-950/90 text-cyan-300 border-cyan-700/70 shadow-sm shadow-cyan-900/50' : 'bg-cyan-100 text-cyan-700 border-cyan-200',
    MARKETING: darkMode ? 'bg-amber-950/90 text-amber-300 border-amber-700/70 shadow-sm shadow-amber-900/50' : 'bg-amber-100 text-amber-700 border-amber-200',
  };

  return (
    <div className={`min-h-screen transition-all duration-500 p-4 sm:p-6 flex flex-col justify-between selection:bg-emerald-500/30 ${darkMode ? 'bg-zinc-950 text-zinc-100' : 'bg-slate-100 text-slate-900'}`}>
      
      <div>
        {/* ÜST NAVİGASYON BARI */}
        <nav className={`mb-5 rounded-2xl border px-5 py-4 flex flex-wrap items-center justify-between gap-3 shadow-xl backdrop-blur-xl transition-all ${darkMode ? 'bg-zinc-900/95 border-zinc-800 shadow-emerald-950/10' : 'bg-white/95 border-slate-200 shadow-slate-200'}`}>
          <div className="flex items-center gap-3.5">
            <div className="h-12 w-12 rounded-2xl overflow-hidden border-2 border-emerald-500 shadow-lg shadow-emerald-900/40">
              <img 
                src={PROFILE_AVATAR} 
                alt="Ömer Yönetici" 
                className="h-full w-full object-cover hover:scale-110 transition-all duration-500"
              />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-lg sm:text-xl font-extrabold tracking-tight bg-gradient-to-r from-emerald-400 via-teal-300 to-cyan-400 bg-clip-text text-transparent">
                  Ömer-DijitalServices
                </h1>
                <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-400 border border-emerald-500/40 shadow-sm">
                  YÖNETİCİ PANELİ v284
                </span>
              </div>
              <p className={`text-xs ${darkMode ? 'text-zinc-400' : 'text-slate-500'}`}>
                120 Devam Eden & 90 İncelemede & 90 Tamamlanan
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            
            {hasLiveRequest && (
              <button
                onClick={connectToLiveChat}
                className="bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-400 hover:to-orange-400 text-black px-4 py-2 rounded-xl text-xs font-black shadow-lg shadow-orange-500/50 animate-bounce cursor-pointer flex items-center gap-2 border border-amber-300"
              >
                <span>🔔</span>
                <span>Müşteri Canlı Bağlanmak İstiyor! (Tıkla ve Bağlan)</span>
              </button>
            )}

            <button
              onClick={() => setIsCartOpen(true)}
              className={`relative px-4 py-2.5 rounded-xl border text-xs font-extrabold flex items-center gap-2 transition-all cursor-pointer shadow-md ${
                darkMode ? 'bg-zinc-800 hover:bg-zinc-700 border-zinc-700 text-emerald-400' : 'bg-white hover:bg-slate-50 border-slate-300 text-emerald-700'
              }`}
            >
              <span className="text-base">🛒</span>
              <span>Sepetim</span>
              {cart.length > 0 && (
                <span className="absolute -top-2 -right-2 bg-emerald-500 text-black text-[11px] font-black h-5 w-5 rounded-full flex items-center justify-center shadow-md animate-pulse">
                  {cart.length}
                </span>
              )}
            </button>

            <div className={`flex p-1 rounded-xl border ${darkMode ? 'bg-zinc-950 border-zinc-800' : 'bg-slate-100 border-slate-200'}`}>
              <button
                onClick={() => setActiveTab('tasks')}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${activeTab === 'tasks' ? 'bg-emerald-600 text-white shadow-md' : darkMode ? 'text-zinc-400 hover:text-white' : 'text-slate-600 hover:text-black'}`}
              >
                📋 Görev Panosu
              </button>
              <button
                onClick={() => setActiveTab('videos')}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${activeTab === 'videos' ? 'bg-emerald-600 text-white shadow-md' : darkMode ? 'text-zinc-400 hover:text-white' : 'text-slate-600 hover:text-black'}`}
              >
                🎥 VIP Eğitimler (40)
                <span className="text-[10px] bg-amber-500 text-black px-1.5 py-0.2 rounded-full font-extrabold">%20 İndirimli</span>
              </button>
            </div>

            <button
              onClick={toggleTheme}
              className={`px-3.5 py-2.5 rounded-xl text-xs font-bold border flex items-center gap-2 transition-all duration-300 hover:scale-105 active:scale-95 cursor-pointer shadow-md ${darkMode ? 'bg-zinc-800 hover:bg-zinc-700 text-amber-300 border-zinc-700 shadow-black/40' : 'bg-slate-100 hover:bg-slate-200 text-slate-800 border-slate-300 shadow-slate-200'}`}
            >
              {darkMode ? '☀️' : '🌙'}
            </button>

            {currentUser ? (
              <div className="flex items-center gap-2">
                <div className={`px-3 py-1.5 rounded-2xl border text-xs font-semibold flex items-center gap-2 transition-all shadow-md ${darkMode ? 'bg-zinc-900 border-emerald-500/50 text-emerald-300 shadow-emerald-950/30' : 'bg-white border-emerald-300 text-emerald-800'}`}>
                  <img 
                    src={PROFILE_AVATAR} 
                    alt="Ömer Profil" 
                    className="h-6 w-6 rounded-full object-cover border-2 border-emerald-500 shadow-sm"
                  />
                  <span className="font-bold">@omer123 (Yönetici)</span>
                </div>
                <button
                  onClick={handleLogout}
                  className={`px-3.5 py-2.5 rounded-xl text-xs font-bold border transition-all hover:scale-105 active:scale-95 cursor-pointer ${darkMode ? 'bg-zinc-800 hover:bg-red-950/80 text-zinc-300 hover:text-red-400 border-zinc-700' : 'bg-slate-100 hover:bg-red-50 text-slate-700 hover:text-red-600 border-slate-300'}`}
                >
                  Çıkış
                </button>
              </div>
            ) : (
              <button
                onClick={() => { setLoginError(''); setShowLoginModal(true); }}
                className="bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 active:scale-95 text-white px-4 py-2.5 rounded-xl text-xs font-bold transition-all shadow-lg shadow-emerald-900/40 cursor-pointer flex items-center gap-1.5"
              >
                🔐 Giriş Yap
              </button>
            )}
          </div>
        </nav>

        {/* SEKME 1: GÖREV PANOSU */}
        {activeTab === 'tasks' && (
          <div>
            <header className={`mb-6 rounded-2xl border p-5 shadow-xl backdrop-blur-md transition-all ${darkMode ? 'bg-zinc-950/90 border-zinc-800 shadow-black/50' : 'bg-white border-slate-200 shadow-slate-200/60'}`}>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5 pb-5 border-b border-zinc-800/40">
                <div className={`border px-4 py-3 rounded-xl transition-all duration-300 hover:border-emerald-500/60 hover:scale-[1.02] shadow-md ${darkMode ? 'bg-zinc-900/70 border-zinc-800' : 'bg-slate-50 border-slate-200'}`}>
                  <p className={`text-[11px] ${darkMode ? 'text-zinc-400' : 'text-slate-500'}`}>Toplam Görev</p>
                  <p className="text-xl font-extrabold">{totalTasks}</p>
                </div>
                <div className={`border px-4 py-3 rounded-xl transition-all duration-300 hover:border-amber-500/60 hover:scale-[1.02] shadow-md ${darkMode ? 'bg-zinc-900/70 border-zinc-800' : 'bg-slate-50 border-slate-200'}`}>
                  <p className={`text-[11px] ${darkMode ? 'text-zinc-400' : 'text-slate-500'}`}>Devam Eden</p>
                  <p className="text-xl font-extrabold text-amber-400">{inProgressTasks}</p>
                </div>
                <div className={`border px-4 py-3 rounded-xl transition-all duration-300 hover:border-emerald-500/60 hover:scale-[1.02] shadow-md ${darkMode ? 'bg-zinc-900/70 border-zinc-800' : 'bg-slate-50 border-slate-200'}`}>
                  <p className={`text-[11px] ${darkMode ? 'text-zinc-400' : 'text-slate-500'}`}>Tamamlanan</p>
                  <p className="text-xl font-extrabold text-emerald-400">{doneTasks}</p>
                </div>
                <div className={`border px-4 py-3 rounded-xl transition-all duration-300 shadow-md ${darkMode ? 'bg-zinc-900/70 border-zinc-800' : 'bg-slate-50 border-slate-200'}`}>
                  <div className={`flex justify-between items-center text-[11px] mb-1.5 ${darkMode ? 'text-zinc-400' : 'text-slate-500'}`}>
                    <span>Genel İlerleme</span>
                    <span className="font-extrabold text-emerald-400">%{completionRate}</span>
                  </div>
                  <div className={`w-full h-2.5 rounded-full overflow-hidden ${darkMode ? 'bg-zinc-800' : 'bg-slate-200'}`}>
                    <div className="bg-gradient-to-r from-emerald-500 to-teal-400 h-full transition-all duration-700 shadow-sm" style={{ width: `${completionRate}%` }} />
                  </div>
                </div>
              </div>

              <div className="pt-4 flex flex-col gap-3.5">
                <form onSubmit={addTask} className={`flex flex-col gap-3.5 p-4 rounded-2xl border transition-all shadow-lg ${darkMode ? 'bg-zinc-900/90 border-zinc-800 shadow-black/50' : 'bg-slate-50 border-slate-200 shadow-slate-200'}`}>
                  <div className="flex flex-wrap sm:flex-nowrap items-center gap-2.5">
                    <select
                      value={newTaskTag}
                      onChange={(e) => setNewTaskTag(e.target.value as Task['tag'])}
                      className={`px-3.5 py-2.5 rounded-xl text-xs font-bold border focus:outline-none focus:border-emerald-500 cursor-pointer transition-all ${darkMode ? 'bg-zinc-950 border-zinc-700 text-zinc-200' : 'bg-white border-slate-300 text-slate-800'}`}
                    >
                      <option value="FEAT">🚀 FEAT</option>
                      <option value="UI">🎨 UI</option>
                      <option value="BUG">🐛 BUG</option>
                      <option value="SETUP">⚙️ SETUP</option>
                      <option value="MARKETING">📈 MARKETING</option>
                    </select>

                    <input
                      type="text"
                      placeholder="Yeni görev başlığı..."
                      value={newTaskTitle}
                      onChange={(e) => setNewTaskTitle(e.target.value)}
                      className={`flex-1 min-w-[200px] px-4 py-2.5 rounded-xl border text-sm focus:outline-none focus:border-emerald-500 transition-all ${darkMode ? 'bg-zinc-950 border-zinc-700 text-white placeholder-zinc-500' : 'bg-white border-slate-300 text-slate-900 placeholder-slate-400'}`}
                    />

                    <select
                      value={newTaskStatus}
                      onChange={(e) => setNewTaskStatus(e.target.value as Task['status'])}
                      className={`px-3.5 py-2.5 rounded-xl text-xs font-bold border focus:outline-none focus:border-emerald-500 cursor-pointer transition-all ${darkMode ? 'bg-zinc-950 border-zinc-700 text-zinc-300' : 'bg-white border-slate-300 text-slate-700'}`}
                    >
                      <option value="backlog">Backlog</option>
                      <option value="ready">Ready</option>
                      <option value="in-progress">In Progress</option>
                      <option value="in-review">In Review</option>
                    </select>

                    <select
                      value={newTaskPriority}
                      onChange={(e) => setNewTaskPriority(e.target.value as Task['priority'])}
                      className={`px-3.5 py-2.5 rounded-xl text-xs font-bold border focus:outline-none focus:border-emerald-500 cursor-pointer transition-all ${darkMode ? 'bg-zinc-950 border-zinc-700 text-zinc-300' : 'bg-white border-slate-300 text-slate-700'}`}
                    >
                      <option value="low">🟢 Low</option>
                      <option value="medium">🟡 Medium</option>
                      <option value="high">🔴 High</option>
                    </select>
                  </div>

                  <div className="flex flex-wrap sm:flex-nowrap items-center gap-2.5">
                    <input
                      type="text"
                      placeholder="Görev açıklaması & teknik detaylar..."
                      value={newTaskDesc}
                      onChange={(e) => setNewTaskDesc(e.target.value)}
                      className={`flex-1 px-4 py-2.5 rounded-xl border text-xs focus:outline-none focus:border-emerald-500 transition-all ${darkMode ? 'bg-zinc-950 border-zinc-700 text-zinc-200 placeholder-zinc-500' : 'bg-white border-slate-300 text-slate-800 placeholder-slate-400'}`}
                    />
                    <input
                      type="url"
                      placeholder="İlgili Link / Doküman URL (https://...)"
                      value={newTaskLink}
                      onChange={(e) => setNewTaskLink(e.target.value)}
                      className={`w-full sm:w-72 px-4 py-2.5 rounded-xl border text-xs focus:outline-none focus:border-emerald-500 transition-all ${darkMode ? 'bg-zinc-950 border-zinc-700 text-zinc-200 placeholder-zinc-500' : 'bg-white border-slate-300 text-slate-800 placeholder-slate-400'}`}
                    />
                    <button
                      type="submit"
                      className="bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 active:scale-95 text-white px-6 py-2.5 rounded-xl text-xs sm:text-sm font-extrabold transition-all shadow-lg shadow-emerald-900/40 cursor-pointer whitespace-nowrap"
                    >
                      + Görev Ekle
                    </button>
                  </div>
                </form>

                <div className="flex flex-wrap sm:flex-nowrap justify-between gap-2.5">
                  <input
                    type="text"
                    placeholder="🔍 Görev veya açıklama ara..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className={`flex-1 px-4 py-2.5 rounded-xl text-xs sm:text-sm border focus:outline-none focus:border-emerald-500 transition-all shadow-md ${darkMode ? 'bg-zinc-950 border-zinc-800 text-zinc-200 placeholder-zinc-500' : 'bg-white border-slate-200 text-slate-800 placeholder-slate-400'}`}
                  />
                  <select
                    value={priorityFilter}
                    onChange={(e) => setPriorityFilter(e.target.value as 'all' | Task['priority'])}
                    className={`px-4 py-2.5 rounded-xl text-xs font-bold border focus:outline-none focus:border-emerald-500 cursor-pointer transition-all shadow-md ${darkMode ? 'bg-zinc-950 border-zinc-800 text-zinc-300' : 'bg-white border-slate-200 text-slate-700'}`}
                  >
                    <option value="all">Tüm Öncelikler</option>
                    <option value="high">Sadece High</option>
                    <option value="medium">Sadece Medium</option>
                    <option value="low">Sadece Low</option>
                  </select>
                </div>
              </div>
            </header>

            <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-4.5 mb-8">
              {columns.map(col => {
                const columnTasks = filteredTasks.filter(t => t.status === col.id);
                const isOver = dragOverCol === col.id;
                return (
                  <div
                    key={col.id}
                    onDragOver={(e) => handleDragOver(e, col.id)}
                    onDragLeave={() => setDragOverCol(null)}
                    onDrop={(e) => handleDrop(e, col.id)}
                    className={`border border-t-4 ${col.color} rounded-2xl p-4 flex flex-col gap-3.5 min-h-[600px] max-h-[800px] overflow-y-auto transition-all shadow-lg ${
                      darkMode
                        ? isOver ? 'bg-emerald-950/40 border-emerald-500 scale-[1.01]' : 'bg-zinc-900/70 border-zinc-800/90'
                        : isOver ? 'bg-emerald-50 border-emerald-500 scale-[1.01]' : 'bg-white/95 border-slate-200'
                    }`}
                  >
                    <div className="flex justify-between items-center pb-1 sticky top-0 backdrop-blur-md py-1 z-10">
                      <div className="flex items-center gap-2.5">
                        <span className={`h-3 w-3 rounded-full ${col.dot} shadow-md animate-pulse`} />
                        <h2 className={`font-extrabold text-xs uppercase tracking-wider ${darkMode ? 'text-zinc-200' : 'text-slate-800'}`}>
                          {col.label}
                        </h2>
                      </div>
                      <span className={`text-xs font-extrabold px-3 py-0.5 rounded-full shadow-inner ${darkMode ? 'bg-zinc-800 text-zinc-200' : 'bg-slate-200 text-slate-800'}`}>
                        {columnTasks.length}
                      </span>
                    </div>

                    <div className="flex flex-col gap-3.5 flex-1">
                      {columnTasks.length === 0 ? (
                        <div className={`flex-1 border border-dashed rounded-xl flex items-center justify-center text-xs transition-all ${darkMode ? 'border-zinc-800 text-zinc-600' : 'border-slate-300 text-slate-400'}`}>
                          {isOver ? 'Buraya bırak' : 'Görev yok'}
                        </div>
                      ) : (
                        columnTasks.map(task => {
                          const completedSub = task.subtasks.filter(s => s.completed).length;
                          return (
                            <div
                              key={task.id}
                              draggable
                              onDragStart={() => handleDragStart(task.id)}
                              onDragEnd={() => { setDraggedTaskId(null); setDragOverCol(null); }}
                              onClick={() => setSelectedTaskId(task.id)}
                              className={`group border p-4 rounded-2xl shadow-md flex flex-col gap-3 transition-all duration-300 hover:-translate-y-1.5 hover:shadow-2xl hover:shadow-emerald-950/40 cursor-grab active:cursor-grabbing ${
                                darkMode ? 'bg-zinc-800/95 hover:bg-zinc-800 border-zinc-700/80 hover:border-emerald-500/80' : 'bg-white hover:bg-slate-50 border-slate-200 hover:border-emerald-500'
                              } ${draggedTaskId === task.id ? 'opacity-40 scale-95' : ''}`}
                            >
                              <div className="flex justify-between items-start gap-2">
                                <span className={`text-[10px] font-extrabold px-2.5 py-0.5 rounded-lg border ${tagColors[task.tag]}`}>
                                  {task.tag}
                                </span>
                                <button
                                  onClick={(e) => { e.stopPropagation(); deleteTask(task.id); }}
                                  title="Görevi sil"
                                  className={`text-xs opacity-60 group-hover:opacity-100 transition-all hover:scale-125 cursor-pointer ${darkMode ? 'text-zinc-400 hover:text-red-400' : 'text-slate-400 hover:text-red-600'}`}
                                >
                                  ✕
                                </button>
                              </div>

                              <p className="text-sm font-extrabold leading-snug">{task.title}</p>
                              
                              {task.description && (
                                <p className={`text-xs line-clamp-2 leading-relaxed ${darkMode ? 'text-zinc-400' : 'text-slate-500'}`}>
                                  {task.description}
                                </p>
                              )}

                              <div className={`flex flex-wrap items-center gap-2 text-[11px] pt-1 ${darkMode ? 'text-zinc-400' : 'text-slate-500'}`}>
                                {task.linkUrl && (
                                  <a
                                    href={task.linkUrl}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    onClick={(e) => e.stopPropagation()}
                                    className="text-emerald-400 hover:underline flex items-center gap-1 bg-emerald-950/80 px-2.5 py-0.5 rounded-md border border-emerald-800/80 shadow-sm"
                                  >
                                    🔗 Link
                                  </a>
                                )}
                                {task.subtasks.length > 0 && (
                                  <span className={`px-2 py-0.5 rounded-md border shadow-sm ${darkMode ? 'bg-zinc-900 border-zinc-700 text-zinc-300' : 'bg-slate-100 border-slate-200 text-slate-700'}`}>
                                    ☑ {completedSub}/{task.subtasks.length}
                                  </span>
                                )}
                              </div>

                              <div className={`flex justify-between items-center pt-3 border-t ${darkMode ? 'border-zinc-700/60' : 'border-slate-100'}`}>
                                <span className={`text-[10px] px-2.5 py-0.5 rounded-lg uppercase font-extrabold shadow-sm ${
                                  task.priority === 'high'
                                    ? darkMode ? 'bg-red-950/90 text-red-400 border border-red-800/90' : 'bg-red-100 text-red-700 border border-red-200'
                                    : task.priority === 'medium'
                                    ? darkMode ? 'bg-amber-950/90 text-amber-400 border border-amber-800/90' : 'bg-amber-100 text-amber-700 border border-amber-200'
                                    : darkMode ? 'bg-blue-950/90 text-blue-400 border border-blue-800/90' : 'bg-blue-100 text-blue-700 border border-blue-200'
                                }`}>
                                  {task.priority}
                                </span>

                                <select
                                  value={task.status}
                                  onClick={(e) => e.stopPropagation()}
                                  onChange={(e) => updateTask(task.id, { status: e.target.value as Task['status'] })}
                                  className={`text-xs border rounded-xl px-2.5 py-1.5 focus:outline-none focus:border-emerald-500 cursor-pointer shadow-sm transition-all ${darkMode ? 'bg-zinc-900 border-zinc-700 text-zinc-200' : 'bg-slate-50 border-slate-300 text-slate-700'}`}
                                >
                                  <option value="backlog">Backlog</option>
                                  <option value="ready">Ready</option>
                                  <option value="in-progress">In Progress</option>
                                  <option value="in-review">In Review</option>
                                  <option value="done">Done</option>
                                </select>
                              </div>
                            </div>
                          );
                        })
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* SEKME 2: 40 ADET VIP EĞİTİMLER */}
        {activeTab === 'videos' && (
          <div className="mb-8">
            <div className={`mb-6 p-6 rounded-2xl border bg-gradient-to-r ${darkMode ? 'from-emerald-950/50 via-zinc-900 to-zinc-900 border-emerald-500/30' : 'from-emerald-50 via-white to-white border-emerald-300'} shadow-xl flex flex-col sm:flex-row items-center justify-between gap-4`}>
              <div className="flex items-center gap-4">
                <div className="h-14 w-14 rounded-2xl overflow-hidden border-2 border-emerald-500 shadow-inner">
                  <img 
                    src={PROFILE_AVATAR} 
                    alt="Ömer Yönetici" 
                    className="h-full w-full object-cover"
                  />
                </div>
                <div>
                  <h2 className="text-lg sm:text-xl font-extrabold flex items-center gap-2">
                    VIP 40 Adet Ücretli Eğitim Serisi 
                    <span className="text-xs bg-amber-500 text-black px-2.5 py-0.5 rounded-full font-black animate-bounce">
                      %20 Ömer İndirimi Aktif!
                    </span>
                  </h2>
                  <p className={`text-xs mt-1 ${darkMode ? 'text-zinc-400' : 'text-slate-600'}`}>
                    Dilediğiniz kursları sepete ekleyip, sağ üstteki Sepetim butonuna tıklayarak sepetinizi açabilirsiniz.
                  </p>
                </div>
              </div>
              <div className="text-right">
                <span className="text-xs font-bold opacity-70 block">Sepet Durumu</span>
                <span className="text-xs font-extrabold text-emerald-400 bg-emerald-950/80 px-3 py-1 rounded-full border border-emerald-700">
                  {cart.length} Kurs Seçildi
                </span>
              </div>
            </div>

            {/* Video Kartları Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
              {DEFAULT_VIDEOS.map(video => {
                const discountedPrice = Math.round(video.price * 0.8);
                const isInCart = cart.some(item => item.id === video.id);

                return (
                  <div 
                    key={video.id}
                    className={`border rounded-2xl p-5 flex flex-col justify-between gap-4 shadow-xl transition-all duration-300 hover:-translate-y-2 hover:shadow-2xl ${
                      darkMode ? 'bg-zinc-900/90 border-zinc-800 hover:border-emerald-500/60' : 'bg-white border-slate-200 hover:border-emerald-500'
                    }`}
                  >
                    <div>
                      <div className="flex justify-between items-start mb-3">
                        <span className="text-3xl p-3 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 shadow-inner">
                          {video.thumbnail}
                        </span>
                        <span className="text-[10px] font-extrabold px-2.5 py-1 rounded-lg bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
                          {video.category}
                        </span>
                      </div>
                      <h3 className="font-extrabold text-base leading-snug mb-1">{video.title}</h3>
                      <p className={`text-xs ${darkMode ? 'text-zinc-400' : 'text-slate-500'}`}>Eğitmen: {video.instructor}</p>
                    </div>

                    <div className="flex flex-col gap-3 pt-3 border-t border-zinc-700/40">
                      <div className="flex justify-between items-center text-xs">
                        <span className="opacity-70">Süre / Seviye:</span>
                        <span className="font-bold">{video.duration} • {video.level}</span>
                      </div>

                      <div className="flex items-center justify-between">
                        <div>
                          <span className="text-[10px] line-through opacity-50 block">{video.price} TL</span>
                          <span className="text-lg font-black text-emerald-400">{discountedPrice} TL</span>
                        </div>
                        
                        <button 
                          onClick={() => addToCart(video)}
                          disabled={isInCart}
                          className={`px-4 py-2 rounded-xl text-xs font-extrabold transition-all shadow-md cursor-pointer ${
                            isInCart 
                              ? 'bg-zinc-700 text-zinc-400 cursor-not-allowed'
                              : 'bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 active:scale-95 text-white shadow-emerald-900/30'
                          }`}
                        >
                          {isInCart ? '✓ Sepette' : '🛒 Sepete Ekle'}
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* 🛒 SEPET ÇEKMECESİ */}
      {isCartOpen && (
        <div onClick={() => setIsCartOpen(false)} className="fixed inset-0 bg-black/85 backdrop-blur-md flex justify-end z-50 animate-fadeIn">
          <div onClick={(e) => e.stopPropagation()} className={`w-full max-w-md h-full flex flex-col justify-between p-6 shadow-2xl border-l backdrop-blur-2xl transition-all ${darkMode ? 'bg-zinc-900 border-zinc-700 text-white' : 'bg-white border-slate-200 text-slate-900'}`}>
            
            <div>
              <div className="flex justify-between items-center border-b pb-4 border-zinc-700/40">
                <div className="flex items-center gap-2">
                  <span className="text-2xl">🛒</span>
                  <h3 className="font-extrabold text-lg">Eğitim Sepetiniz ({cart.length})</h3>
                </div>
                <button onClick={() => setIsCartOpen(false)} className="text-zinc-400 hover:text-emerald-500 text-base font-bold cursor-pointer">✕</button>
              </div>

              <div className="flex flex-col gap-3.5 my-4 max-h-[50vh] overflow-y-auto pr-1">
                {cart.length === 0 ? (
                  <div className="text-center py-16 opacity-60 text-sm">
                    Sepetiniz henüz boş kral. VIP Eğitimlerden dilediğiniz kadar kurs ekleyebilirsiniz.
                  </div>
                ) : (
                  cart.map(item => {
                    const itemDiscount = Math.round(item.price * 0.8);
                    return (
                      <div key={item.id} className={`flex items-center justify-between p-3.5 rounded-2xl border shadow-sm ${darkMode ? 'bg-zinc-950/80 border-zinc-800' : 'bg-slate-50 border-slate-200'}`}>
                        <div className="flex items-center gap-3">
                          <span className="text-2xl p-2 rounded-xl bg-emerald-500/10 border border-emerald-500/20">{item.thumbnail}</span>
                          <div>
                            <h4 className="font-extrabold text-xs leading-snug">{item.title}</h4>
                            <p className="text-[11px] text-emerald-400 font-bold mt-0.5">{itemDiscount} TL <span className="text-[9px] line-through opacity-50 font-normal">{item.price} TL</span></p>
                          </div>
                        </div>
                        <button 
                          onClick={() => removeFromCart(item.id)}
                          className="text-xs text-red-500 hover:text-red-400 font-bold p-2 cursor-pointer transition-all hover:scale-125"
                          title="Ürünü çıkar"
                        >
                          🗑️
                        </button>
                      </div>
                    );
                  })
                )}
              </div>
            </div>

            <div className={`border-t pt-4 flex flex-col gap-3 ${darkMode ? 'border-zinc-800' : 'border-slate-200'}`}>
              <div className="flex justify-between items-center text-xs opacity-75">
                <span>Ara Toplam:</span>
                <span className="line-through">{totalCartOriginalPrice} TL</span>
              </div>
              <div className="flex justify-between items-center text-xs text-emerald-400 font-bold">
                <span>Ömer İndirimi (%20):</span>
                <span>-{totalCartOriginalPrice - totalCartDiscountedPrice} TL</span>
              </div>
              <div className="flex justify-between items-center text-base font-black pt-1 border-t border-zinc-700/40">
                <span>Toplam Ödenecek:</span>
                <span className="text-xl text-emerald-400">{totalCartDiscountedPrice} TL</span>
              </div>

              <a
                href={cart.length > 0 ? `https://shop.iyzico.com/checkout?total=${totalCartDiscountedPrice}&items=${cart.length}` : '#'}
                onClick={(e) => {
                  if (cart.length === 0) {
                    e.preventDefault();
                    alert('Sepetiniz boş! Lütfen önce eğitime ekleyin.');
                  } else {
                    alert(`Sayın Yönetici Ömer, ${totalCartDiscountedPrice} TL tutarındaki ${cart.length} adet eğitim için güvenli iyzico ödeme sayfasına yönlendiriliyorsunuz!`);
                  }
                }}
                className={`w-full py-3.5 rounded-xl text-sm font-extrabold transition-all shadow-lg text-center cursor-pointer flex items-center justify-center gap-2 ${
                  cart.length > 0 
                    ? 'bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white shadow-emerald-950/50 active:scale-95' 
                    : 'bg-zinc-800 text-zinc-500 cursor-not-allowed'
                }`}
              >
                🔒 Toplam {totalCartDiscountedPrice} TL ile Güvenli Ödeme Yap
              </a>
            </div>

          </div>
        </div>
      )}

      {/* SAĞ ALT KÖŞE YAPAY ZEKA CANLI DESTEK WIDGET */}
      <div className="fixed bottom-5 right-5 z-50">
        {!isChatOpen ? (
          <button
            onClick={() => setIsChatOpen(true)}
            className="group relative bg-gradient-to-r from-emerald-600 to-teal-500 hover:from-emerald-500 hover:to-teal-400 text-white p-4 rounded-full shadow-2xl shadow-emerald-900/60 transition-all duration-300 hover:scale-110 active:scale-95 cursor-pointer flex items-center justify-center border-2 border-emerald-400/50"
            title="Canlı Destek"
          >
            <span className="absolute -top-1 -right-1 h-3.5 w-3.5 bg-red-500 rounded-full border-2 border-zinc-950 animate-pulse" />
            <span className="text-2xl">💬</span>
          </button>
        ) : (
          <div className={`border rounded-3xl w-80 sm:w-96 shadow-2xl flex flex-col h-[480px] overflow-hidden backdrop-blur-2xl transition-all ${darkMode ? 'bg-zinc-900/95 border-zinc-700 text-white shadow-emerald-950/40' : 'bg-white/95 border-slate-300 text-slate-900'}`}>
            
            <div className="bg-gradient-to-r from-emerald-600 to-teal-600 text-white px-4 py-3.5 flex justify-between items-center shadow-md">
              <div className="flex items-center gap-3">
                <div className="relative">
                  <div className="h-9 w-9 rounded-full overflow-hidden border-2 border-white/80 shadow">
                    <img src={PROFILE_AVATAR} alt="Ömer" className="h-full w-full object-cover" />
                  </div>
                  <span className={`absolute bottom-0 right-0 h-2.5 w-2.5 rounded-full border-2 border-emerald-600 ${isLiveConnected ? 'bg-emerald-400 animate-ping' : 'bg-emerald-400'}`} />
                </div>
                <div>
                  <h4 className="font-extrabold text-xs">
                    {isLiveConnected ? 'Ömer Bey (Canlı Bağlantı)' : 'Ömer-Dijital Asistanı'}
                  </h4>
                  <p className="text-[10px] text-emerald-100 opacity-90">
                    {isLiveConnected ? '🟢 Müşteriyle Görüşüyorsunuz' : '🤖 Yapay Zeka Devrede'}
                  </p>
                </div>
              </div>
              <button
                onClick={() => setIsChatOpen(false)}
                className="text-white/80 hover:text-white text-lg font-black h-7 w-7 rounded-full flex items-center justify-center hover:bg-black/20 transition-all cursor-pointer"
              >
                ✕
              </button>
            </div>

            <div className="flex-1 p-3.5 overflow-y-auto flex flex-col gap-3 text-xs">
              {chatMessages.map((msg, idx) => (
                <div
                  key={idx}
                  className={`flex flex-col max-w-[85%] ${
                    msg.sender === 'user' 
                      ? 'ml-auto items-end' 
                      : msg.sender === 'live-agent' 
                      ? 'mx-auto items-center text-center w-full' 
                      : 'mr-auto items-start'
                  }`}
                >
                  <div
                    className={`p-3 rounded-2xl leading-relaxed shadow-sm ${
                      msg.sender === 'user'
                        ? 'bg-emerald-600 text-white rounded-br-xs'
                        : msg.sender === 'live-agent'
                        ? 'bg-amber-500 text-black font-extrabold text-[11px] w-full border border-amber-300'
                        : darkMode ? 'bg-zinc-800 text-zinc-200 border border-zinc-700 rounded-bl-xs' : 'bg-slate-100 text-slate-800 border border-slate-200 rounded-bl-xs'
                    }`}
                  >
                    {msg.text}
                  </div>
                  {msg.sender !== 'live-agent' && (
                    <span className="text-[9px] opacity-50 mt-1 px-1">{msg.time}</span>
                  )}
                </div>
              ))}
              <div ref={chatEndRef} />
            </div>

            <form onSubmit={handleSendMessage} className={`p-3 border-t flex items-center gap-2 ${darkMode ? 'bg-zinc-950 border-zinc-800' : 'bg-slate-50 border-slate-200'}`}>
              <input
                type="text"
                placeholder={isLiveConnected ? "Müşteriye yanıtınızı yazın..." : "Canlı bağlanmak için 'Ömer'e bağlan' yazın..."}
                value={chatInput}
                onChange={(e) => setChatInput(e.target.value)}
                className={`flex-1 border rounded-xl px-3.5 py-2.5 text-xs focus:outline-none focus:border-emerald-500 transition-all ${darkMode ? 'bg-zinc-900 border-zinc-700 text-white placeholder-zinc-500' : 'bg-white border-slate-300 text-slate-900 placeholder-slate-400'}`}
              />
              <button
                type="submit"
                className="bg-emerald-600 hover:bg-emerald-500 active:scale-95 text-white px-4 py-2.5 rounded-xl text-xs font-extrabold transition-all shadow-md shadow-emerald-950/40 cursor-pointer"
              >
                Gönder
              </button>
            </form>
          </div>
        )}
      </div>

      {/* PROFESYONEL İLETİŞİM & SOSYAL MEDYA FOOTER */}
      <footer className={`mt-8 rounded-2xl border p-6 flex flex-col md:flex-row items-center justify-between gap-4 shadow-2xl backdrop-blur-xl transition-all ${darkMode ? 'bg-zinc-900/95 border-zinc-800 text-zinc-300 shadow-black/60' : 'bg-white/95 border-slate-200 text-slate-700 shadow-slate-200'}`}>
        <div className="flex items-center gap-4">
          <div className="h-12 w-12 rounded-2xl overflow-hidden border-2 border-emerald-500 shadow-lg shadow-emerald-900/40">
            <img 
              src={PROFILE_AVATAR} 
              alt="Ömer Yönetici" 
              className="h-full w-full object-cover"
            />
          </div>
          <div>
            <p className="text-sm font-extrabold">Ömer-DijitalServices İletişim Hattı</p>
            <p className="text-xs opacity-80">Projeler ve kurumsal destek için bize ulaşın</p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3.5 text-xs font-extrabold">
          <a 
            href="tel:+9053458970018" 
            className={`px-4.5 py-3 rounded-xl border transition-all duration-300 hover:scale-105 shadow-md flex items-center gap-2 ${darkMode ? 'bg-zinc-950 border-zinc-700 hover:border-emerald-500 text-zinc-200' : 'bg-slate-50 border-slate-300 hover:border-emerald-500 text-slate-800'}`}
          >
            📱 +90 (534) 589 70 18
          </a>
          <a 
            href="https://instagram.com/omerrk27" 
            target="_blank" 
            rel="noopener noreferrer" 
            className={`px-4.5 py-3 rounded-xl border transition-all duration-300 hover:scale-105 shadow-md flex items-center gap-2 ${darkMode ? 'bg-zinc-950 border-zinc-700 hover:border-emerald-500 text-pink-400' : 'bg-slate-50 border-slate-300 hover:border-emerald-500 text-pink-600'}`}
          >
            📸 Instagram: @omerrk27
          </a>
        </div>
      </footer>

      {/* GİRİŞ PENCERESİ */}
      {showLoginModal && (
        <div onClick={() => setShowLoginModal(false)} className="fixed inset-0 bg-black/85 backdrop-blur-md flex items-center justify-center p-4 z-50 animate-fadeIn">
          <div onClick={(e) => e.stopPropagation()} className={`border rounded-2xl max-w-sm w-full p-6 shadow-2xl flex flex-col gap-4 ${darkMode ? 'bg-zinc-900 border-zinc-700 text-white shadow-emerald-950/20' : 'bg-white border-slate-200 text-slate-900'}`}>
            <div className="flex justify-between items-center border-b pb-3 border-zinc-700/40">
              <div className="flex items-center gap-2">
                <span className="text-xl">🔐</span>
                <h3 className="font-extrabold text-base">Ömer-DijitalServices Giriş</h3>
              </div>
              <button onClick={() => setShowLoginModal(false)} className="text-zinc-400 hover:text-emerald-500 text-sm font-bold cursor-pointer">✕</button>
            </div>

            <form onSubmit={handleLogin} className="flex flex-col gap-3.5">
              <div>
                <label className="block text-xs font-bold mb-1 opacity-80">Kullanıcı Adı</label>
                <input
                  type="text"
                  placeholder="omer123"
                  value={usernameInput}
                  onChange={(e) => setUsernameInput(e.target.value)}
                  className={`w-full border rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-emerald-500 transition-all ${darkMode ? 'bg-zinc-950 border-zinc-700 text-white' : 'bg-slate-50 border-slate-300 text-slate-900'}`}
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-bold mb-1 opacity-80">Şifre</label>
                <input
                  type="password"
                  placeholder="••••"
                  value={passwordInput}
                  onChange={(e) => setPasswordInput(e.target.value)}
                  className={`w-full border rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-emerald-500 transition-all ${darkMode ? 'bg-zinc-950 border-zinc-700 text-white' : 'bg-slate-50 border-slate-300 text-slate-900'}`}
                  required
                />
              </div>

              {loginError && (
                <p className="text-xs text-red-500 bg-red-500/10 border border-red-500/30 rounded-xl px-3.5 py-2.5 font-bold">{loginError}</p>
              )}

              <button type="submit" className="mt-2 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 active:scale-95 text-white py-3 rounded-xl text-sm font-extrabold transition-all shadow-lg shadow-emerald-950/50 cursor-pointer">
                Giriş Yap
              </button>
            </form>
          </div>
        </div>
      )}

      {/* GÖREV DETAY VE DÜZENLEME MODALI */}
      {selectedTask && (
        <div onClick={() => setSelectedTaskId(null)} className="fixed inset-0 bg-black/85 backdrop-blur-md flex items-center justify-center p-4 z-50 animate-fadeIn">
          <div onClick={(e) => e.stopPropagation()} className={`border rounded-2xl max-w-lg w-full p-6 shadow-2xl flex flex-col gap-5 max-h-[90vh] overflow-y-auto ${darkMode ? 'bg-zinc-900 border-zinc-700 text-white' : 'bg-white border-slate-200 text-slate-900'}`}>
            <div className="flex justify-between items-start gap-3 border-b border-zinc-700/40 pb-4">
              <div className="flex-1">
                <span className={`text-[10px] font-extrabold px-2.5 py-1 rounded-lg border ${tagColors[selectedTask.tag]}`}>{selectedTask.tag}</span>
                <input
                  type="text"
                  value={selectedTask.title}
                  onChange={(e) => updateTask(selectedTask.id, { title: e.target.value })}
                  className="w-full mt-2.5 bg-transparent text-lg font-extrabold focus:outline-none border-b border-transparent focus:border-emerald-500 pb-1 transition-all"
                />
              </div>
              <button onClick={() => setSelectedTaskId(null)} className={`h-8 w-8 rounded-xl flex items-center justify-center transition-all cursor-pointer ${darkMode ? 'bg-zinc-800 text-zinc-400 hover:text-white' : 'bg-slate-100 text-slate-600 hover:text-black'}`}>✕</button>
            </div>

            <div className="grid grid-cols-3 gap-3">
              <div>
                <label className="block text-[11px] opacity-75 font-bold mb-1">Durum</label>
                <select
                  value={selectedTask.status}
                  onChange={(e) => updateTask(selectedTask.id, { status: e.target.value as Task['status'] })}
                  className={`w-full border rounded-xl px-3 py-2 text-xs font-bold focus:outline-none focus:border-emerald-500 transition-all ${darkMode ? 'bg-zinc-950 border-zinc-700 text-zinc-200' : 'bg-slate-50 border-slate-300 text-slate-800'}`}
                >
                  <option value="backlog">Backlog</option>
                  <option value="ready">Ready</option>
                  <option value="in-progress">In Progress</option>
                  <option value="in-review">In Review</option>
                  <option value="done">Done</option>
                </select>
              </div>
              <div>
                <label className="block text-[11px] opacity-75 font-bold mb-1">Öncelik</label>
                <select
                  value={selectedTask.priority}
                  onChange={(e) => updateTask(selectedTask.id, { priority: e.target.value as Task['priority'] })}
                  className={`w-full border rounded-xl px-3 py-2 text-xs font-bold focus:outline-none focus:border-emerald-500 transition-all ${darkMode ? 'bg-zinc-950 border-zinc-700 text-zinc-200' : 'bg-slate-50 border-slate-300 text-slate-800'}`}
                >
                  <option value="low">Low</option>
                  <option value="medium">Medium</option>
                  <option value="high">High</option>
                </select>
              </div>
              <div>
                <label className="block text-[11px] opacity-75 font-bold mb-1">Son Tarih</label>
                <input
                  type="date"
                  value={selectedTask.dueDate}
                  onChange={(e) => updateTask(selectedTask.id, { dueDate: e.target.value })}
                  className={`w-full border rounded-xl px-2.5 py-2 text-xs font-bold focus:outline-none focus:border-emerald-500 transition-all ${darkMode ? 'bg-zinc-950 border-zinc-700 text-zinc-200' : 'bg-slate-50 border-slate-300 text-slate-800'}`}
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold mb-1.5 opacity-80">Açıklama & Bilgilendirme Notu</label>
              <textarea
                rows={3}
                placeholder="Görevle ilgili teknik detayları yaz..."
                value={selectedTask.description}
                onChange={(e) => updateTask(selectedTask.id, { description: e.target.value })}
                className={`w-full border rounded-xl p-3 text-sm focus:outline-none focus:border-emerald-500 transition-all ${darkMode ? 'bg-zinc-950 border-zinc-700 text-zinc-200' : 'bg-slate-50 border-slate-300 text-slate-800'}`}
              />
            </div>

            <div>
              <label className="block text-xs font-bold mb-1.5 opacity-80">İlgili Doküman / Kaynak Linki</label>
              <input
                type="url"
                placeholder="https://..."
                value={selectedTask.linkUrl}
                onChange={(e) => updateTask(selectedTask.id, { linkUrl: e.target.value })}
                className={`w-full border rounded-xl px-3.5 py-2.5 text-xs focus:outline-none focus:border-emerald-500 transition-all ${darkMode ? 'bg-zinc-950 border-zinc-700 text-zinc-200' : 'bg-slate-50 border-slate-300 text-slate-800'}`}
              />
            </div>

            <div>
              <label className="block text-xs font-bold mb-2 opacity-80">
                Alt Görevler ({selectedTask.subtasks.filter(s => s.completed).length}/{selectedTask.subtasks.length})
              </label>
              <div className="flex flex-col gap-2 mb-3 max-h-36 overflow-y-auto">
                {selectedTask.subtasks.map(st => (
                  <label key={st.id} className={`flex items-center gap-2.5 border px-3.5 py-2.5 rounded-xl cursor-pointer transition-all ${darkMode ? 'bg-zinc-950/80 border-zinc-800 hover:border-zinc-700' : 'bg-slate-50 border-slate-200 hover:border-slate-300'}`}>
                    <input
                      type="checkbox"
                      checked={st.completed}
                      onChange={() => toggleSubtask(selectedTask.id, st.id)}
                      className="accent-emerald-500 h-4 w-4 cursor-pointer"
                    />
                    <span className={`text-xs font-medium ${st.completed ? 'line-through opacity-50' : ''}`}>{st.text}</span>
                  </label>
                ))}
              </div>
              <form onSubmit={(e) => addSubtask(selectedTask.id, e)} className="flex gap-2">
                <input
                  type="text"
                  placeholder="Yeni alt görev ekle..."
                  value={newSubtaskText}
                  onChange={(e) => setNewSubtaskText(e.target.value)}
                  className={`flex-1 border rounded-xl px-3.5 py-2 text-xs focus:outline-none focus:border-emerald-500 transition-all ${darkMode ? 'bg-zinc-950 border-zinc-700 text-white' : 'bg-slate-50 border-slate-300 text-slate-900'}`}
                />
                <button type="submit" className={`px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${darkMode ? 'bg-zinc-800 hover:bg-zinc-700 text-zinc-200' : 'bg-slate-200 hover:bg-slate-300 text-slate-800'}`}>
                  Ekle
                </button>
              </form>
            </div>

            <div className="flex justify-between items-center pt-3 border-t border-zinc-700/40">
              <button onClick={() => deleteTask(selectedTask.id)} className="text-xs text-red-500 hover:text-red-400 font-bold transition-all cursor-pointer">
                Görevi Sil
              </button>
              <button onClick={() => setSelectedTaskId(null)} className="bg-emerald-600 hover:bg-emerald-500 text-white px-5 py-2.5 rounded-xl text-xs font-extrabold transition-all cursor-pointer shadow-lg shadow-emerald-950/40">
                Tamam
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}