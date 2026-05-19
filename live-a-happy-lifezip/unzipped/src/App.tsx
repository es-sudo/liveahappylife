import {Home, Compass, MessageSquare, TrendingUp, User, Bell, Menu, Search, Star, Heart, Zap, Award, ChevronRight, CheckCircle2, LogOut, Crown} from 'lucide-react';
import {useState} from 'react';
import {motion, AnimatePresence} from 'motion/react';
import {BarChart, Bar, ResponsiveContainer, Cell} from 'recharts';
import {cn} from '@/src/lib/utils';

// --- Types ---
type Screen = 'home' | 'explore' | 'reflect' | 'grow' | 'profile';

// --- Mock Data ---
const CATEGORIES = [
  { id: 1, title: 'Emotional Wellbeing', subtitle: 'Mindful', image: 'https://images.unsplash.com/photo-1518199266791-5375a83190b7?auto=format&fit=crop&q=80&w=400' },
  { id: 2, title: 'Personal Growth', subtitle: 'Evolution', image: 'https://images.unsplash.com/photo-1441974231531-c6227db76b6e?auto=format&fit=crop&q=80&w=400' },
  { id: 3, title: 'Relationships', subtitle: 'Connection', image: 'https://images.unsplash.com/photo-1516589174184-c6852657d84a?auto=format&fit=crop&q=80&w=400' },
  { id: 4, title: 'Life Transitions', subtitle: 'Journey', image: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&q=80&w=400' },
  { id: 5, title: 'Mindfulness', subtitle: 'Presence', image: 'https://images.unsplash.com/photo-1506126613408-eca07ce68773?auto=format&fit=crop&q=80&w=400' },
  { id: 6, title: 'Self Love', subtitle: 'Gentleness', image: 'https://images.unsplash.com/photo-1490730141103-6cac27aaab94?auto=format&fit=crop&q=80&w=400' },
];

const GROWTH_DATA = [
  { name: 'M', value: 4 },
  { name: 'T', value: 7 },
  { name: 'W', value: 5 },
  { name: 'T', value: 10 },
  { name: 'F', value: 12 },
];

// --- Components ---

const Navbar = ({ active, setScreen }: { active: Screen, setScreen: (s: Screen) => void }) => {
  const tabs: { id: Screen, label: string, icon: any }[] = [
    { id: 'home', label: 'Home', icon: Home },
    { id: 'explore', label: 'Explore', icon: Compass },
    { id: 'reflect', label: 'Reflect', icon: MessageSquare },
    { id: 'grow', label: 'Grow', icon: TrendingUp },
    { id: 'profile', label: 'Profile', icon: User },
  ];

  return (
    <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-100 flex justify-around items-center h-[70px] pb-2 z-50 shadow-[0_-4px_12px_rgba(0,0,0,0.03)]">
      {tabs.map((tab) => {
        const IsActive = active === tab.id;
        const Icon = tab.icon;
        return (
          <button
            key={tab.id}
            onClick={() => setScreen(tab.id)}
            className="flex flex-col items-center gap-1 transition-colors relative"
          >
            <div className={cn(
              "p-1 rounded-xl transition-all duration-300",
              IsActive ? "text-accent scale-110" : "text-gray-400"
            )}>
              <Icon size={22} strokeWidth={IsActive ? 2.5 : 2} />
            </div>
            <span className={cn(
              "text-[12px] transition-colors",
              IsActive ? "text-accent font-semibold" : "text-gray-400"
            )}>
              {tab.label}
            </span>
          </button>
        );
      })}
    </div>
  );
};

const Header = ({ title, showStreak = true }: { title: string, showStreak?: boolean }) => (
  <div className="sticky top-0 bg-bg/80 backdrop-blur-md z-40 flex justify-between items-center px-6 py-6 mb-2">
    <Menu className="text-accent cursor-pointer" size={24} />
    <h1 className="text-accent font-bold text-[18px]">{title}</h1>
    <div className="flex items-center gap-3">
      {showStreak && (
        <div className="bg-[#c4623a] text-white px-3 py-1 rounded-full flex items-center gap-1 shadow-sm">
          <span className="text-[12px] font-bold whitespace-nowrap">🔥 12</span>
        </div>
      )}
      <Bell className="text-accent cursor-pointer" size={24} />
    </div>
  </div>
);

const HomeScreen = () => (
  <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="pb-28 px-6">
    <div className="mb-8">
      <h2 className="text-[24px] font-bold text-text-main leading-tight mb-1">Good morning, Elisabeth</h2>
      <p className="text-gray-500 text-[14px]">How are you feeling today?</p>
    </div>

    {/* Mood Check-in */}
    <div className="flex justify-between items-center mb-10">
      {['😔', '😐', '🙂', '😊', '✨'].map((emoji, i) => (
        <button key={i} className={cn(
          "flex flex-col items-center justify-center w-[52px] h-[52px] rounded-[14px] transition-all duration-300 shadow-sm",
          i === 3 ? "bg-accent text-white scale-110 shadow-lg shadow-accent/20" : "bg-card text-text-main"
        )}>
          <span className="text-2xl">{emoji}</span>
        </button>
      ))}
    </div>

    {/* Daily Quote Card */}
    <div className="relative rounded-[24px] overflow-hidden min-h-[340px] flex flex-col justify-end p-8 mb-10 shadow-lg group">
      <img
        src="https://images.unsplash.com/photo-1493246507139-91e8bef99c02?auto=format&fit=crop&q=80&w=800"
        className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
        alt="Mountain view"
      />
      <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent" />
      <div className="relative z-10">
        <div className="w-8 h-1 bg-accent mb-6" />
        <p className="text-[18px] font-semibold italic text-white leading-relaxed mb-6">
          "In the depth of winter, I finally learned that within me there lay an invincible summer."
        </p>
        <p className="text-[12px] font-normal text-white/70 tracking-wider uppercase">Albert Camus</p>
      </div>
    </div>

    {/* Featured Cards */}
    <div className="space-y-6">
      <div className="bg-white rounded-[24px] p-8 flex flex-col gap-3 shadow-sm border border-gray-50">
        <h4 className="text-[18px] font-semibold text-text-main">Reflect on Yesterday</h4>
        <p className="text-[14px] text-gray-500 leading-relaxed">You recorded 3 moments of gratitude. Ready to add more?</p>
        <button className="text-accent text-[14px] font-bold flex items-center gap-1 mt-4 hover:translate-x-1 transition-transform cursor-pointer">
          Review Journal <ChevronRight size={18} />
        </button>
      </div>

      <div className="bg-accent rounded-[24px] p-10 text-center flex flex-col items-center gap-4 shadow-xl shadow-accent/20">
        <div className="p-3 bg-white/20 rounded-2xl"><MessageSquare className="text-white" size={32} /></div>
        <h4 className="text-[24px] font-bold text-white">5 Min Calm</h4>
        <p className="text-[12px] text-white/70 font-bold tracking-widest uppercase">RECOMMENDED FOR YOU</p>
      </div>
    </div>
  </motion.div>
);

const ExploreScreen = () => (
  <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="pb-28 px-6">
    <h1 className="text-[24px] font-bold text-text-main mb-6">Explore</h1>
    
    <div className="relative mb-8">
      <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
      <input
        type="text"
        placeholder="Search reflections..."
        className="w-full bg-white rounded-2xl py-4 pl-12 pr-4 shadow-sm text-[14px] border-none focus:ring-2 focus:ring-accent/20"
      />
    </div>

    <div className="grid grid-cols-2 gap-4 mb-10">
      {CATEGORIES.map((cat) => (
        <div key={cat.id} className="bg-card rounded-[24px] p-5 h-40 flex flex-col justify-between shadow-sm group hover:scale-[1.02] transition-transform">
          <span className="text-3xl grayscale group-hover:grayscale-0 transition-all">{['🌿', '🚀', '🤝', '⏳', '🧘', '💖'][cat.id - 1]}</span>
          <div>
            <span className="text-[10px] font-bold text-accent uppercase tracking-widest block mb-1">{cat.subtitle}</span>
            <h3 className="text-[14px] font-semibold text-text-main leading-tight">{cat.title}</h3>
          </div>
        </div>
      ))}
    </div>

    <div className="bg-card/40 border border-card p-10 rounded-[24px] relative overflow-hidden text-center">
      <div className="absolute inset-0 dot-pattern opacity-5" />
      <p className="italic text-text-main text-[18px] leading-relaxed mb-6">
        "The only way to make sense out of change is to plunge into it, move with it, and join the dance."
      </p>
      <p className="text-[12px] font-bold text-gray-400 tracking-widest uppercase">— Alan Watts</p>
    </div>
  </motion.div>
);

const ReflectScreen = () => (
  <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="pb-28 px-6">
    <div className="mb-8">
      <h2 className="text-[24px] font-bold text-text-main">Reflect</h2>
      <p className="text-gray-500 text-[14px]">Quiet your mind and look inward.</p>
    </div>

    <div className="bg-white rounded-[24px] p-6 mb-10 shadow-sm border border-gray-50">
      <p className="text-[10px] font-bold tracking-widest uppercase text-gray-400 mb-6">LAST 7 DAYS</p>
      <div className="flex justify-between items-center px-2">
        {[true, false, true, true, false, true, true].map((active, i) => (
          <div key={i} className={cn(
            "w-2.5 h-2.5 rounded-full",
            active ? "bg-accent shadow-sm shadow-accent/40" : "bg-card"
          )} />
        ))}
      </div>
    </div>

    <div className="space-y-6">
      <div className="bg-card p-6 rounded-[24px] flex justify-between items-center shadow-sm">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 bg-white/50 rounded-2xl flex items-center justify-center text-2xl">☀️</div>
          <div>
            <h3 className="text-[18px] font-semibold text-text-main">Morning Intention</h3>
            <p className="text-[12px] text-gray-500">Start your day with focus</p>
          </div>
        </div>
        <Crown size={20} className="text-[#d4af37] fill-[#d4af37]" />
      </div>

      <div className="bg-card p-6 rounded-[24px] flex justify-between items-center shadow-sm">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 bg-white/50 rounded-2xl flex items-center justify-center text-2xl">🌙</div>
          <div>
            <h3 className="text-[18px] font-semibold text-text-main">Evening Wind-Down</h3>
            <p className="text-[12px] text-gray-500">Reflect on your wins</p>
          </div>
        </div>
        <Crown size={20} className="text-[#d4af37] fill-[#d4af37]" />
      </div>
    </div>
  </motion.div>
);

const GrowScreen = () => (
  <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="pb-28 px-6 flex flex-col items-center">
    <div className="w-full mb-10">
      <h2 className="text-[24px] font-bold text-text-main">Grow</h2>
    </div>

    {/* Circular Progress */}
    <div className="relative w-56 h-56 flex items-center justify-center mb-12">
      <svg className="w-full h-full rotate-[-90deg]" viewBox="0 0 100 100">
        <circle cx="50" cy="50" r="44" fill="none" stroke="#f2e4c8" strokeWidth="8" />
        <circle
          cx="50" cy="50" r="44" fill="none" stroke="#c4623a" strokeWidth="8"
          strokeDasharray="276.46" strokeDashoffset="69.1"
          strokeLinecap="round"
          className="transition-all duration-1000"
        />
      </svg>
      <div className="absolute inset-0 flex items-center justify-center flex-col">
        <p className="text-[32px] font-bold text-text-main leading-none">12</p>
        <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mt-1">DAY STREAK</p>
      </div>
    </div>

    {/* Badges */}
    <div className="w-full mb-12">
      <p className="text-[18px] font-semibold text-text-main mb-6 px-1">Milestones</p>
      <div className="flex justify-between gap-2">
        {['🌱', '🔥', '💎', '👑'].map((icon, i) => (
          <div key={i} className={cn(
            "w-[70px] h-[70px] rounded-full flex items-center justify-center text-2xl border-2 transition-all shadow-sm",
            i < 2 ? "bg-card border-accent" : "bg-bg border-gray-100 grayscale opacity-40"
          )}>
            {icon}
          </div>
        ))}
      </div>
    </div>

    {/* Insight Card */}
    <div className="w-full bg-white rounded-[24px] p-8 shadow-sm border border-gray-50 flex flex-col gap-6">
      <p className="text-[18px] font-semibold text-text-main">Growth Insight</p>
      <div className="h-24 w-full flex items-end gap-3 px-2">
        {[40, 60, 85, 50, 70].map((h, i) => (
          <div 
            key={i} 
            className={cn("flex-1 rounded-t-lg transition-all duration-700", h === 85 ? "bg-accent" : "bg-card")} 
            style={{ height: `${h}%` }}
          />
        ))}
      </div>
      <p className="text-[14px] text-gray-500 leading-relaxed text-left">
        Your focus on 'Personal Growth' is up by 12% this week. Keep showing up for yourself.
      </p>
    </div>
  </motion.div>
);

const ProfileScreen = () => (
  <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="pb-28 px-6 text-left">
    <div className="flex items-center gap-6 mb-10 mt-4">
      <div className="w-20 h-20 rounded-full bg-accent flex items-center justify-center text-white text-2xl font-bold shadow-lg shadow-accent/20">
        E
      </div>
      <div>
        <h2 className="text-[24px] font-bold text-text-main">Elisabeth</h2>
        <p className="text-[12px] font-normal text-gray-500">Joined Oct 2024 • 12 Day Streak</p>
      </div>
    </div>

    <div className="bg-accent rounded-[24px] p-8 text-white mb-10 shadow-xl shadow-accent/20">
      <div className="flex justify-between items-start mb-6">
        <h3 className="text-[18px] font-semibold">Premium Benefits</h3>
        <Crown size={24} className="fill-white opacity-80" />
      </div>
      <ul className="text-[12px] space-y-3 mb-8 opacity-90">
        {[
          'Morning Intention & Evening Wind-Down',
          'Weekly Check-In Report',
          'Monthly Growth Wrap & Vision Board',
        ].map((item, i) => (
          <li key={i} className="flex items-center gap-3">
             <div className="w-1 h-1 bg-white rounded-full" /> {item}
          </li>
        ))}
      </ul>
      <button className="w-full bg-white text-accent py-4 rounded-xl font-bold text-[14px] shadow-sm active:scale-95 transition-transform">
        Upgrade to Premium
      </button>
    </div>

    <div className="space-y-1 bg-white/50 rounded-[24px] overflow-hidden border border-gray-100 mb-8">
      {[
        'Account Settings',
        'Privacy & Security',
      ].map((item, i) => (
        <button key={i} className="w-full flex items-center justify-between p-6 hover:bg-white transition-colors border-b border-gray-50 last:border-0">
          <span className="text-[14px] font-medium text-text-main">{item}</span>
          <ChevronRight size={18} className="text-gray-300" />
        </button>
      ))}
      <button className="w-full flex items-center justify-between p-6 hover:bg-red-50/30 transition-colors">
        <span className="text-[14px] font-semibold text-red-500">Sign Out</span>
      </button>
    </div>
  </motion.div>
);

// --- Main App ---

export default function App() {
  const [screen, setScreen] = useState<Screen>('home');

  const renderScreen = () => {
    switch (screen) {
      case 'home': return <HomeScreen />;
      case 'explore': return <ExploreScreen />;
      case 'reflect': return <ReflectScreen />;
      case 'grow': return <GrowScreen />;
      case 'profile': return <ProfileScreen />;
      default: return <HomeScreen />;
    }
  };

  const getTitle = () => {
    switch (screen) {
      case 'home': return 'Live a Happy Life';
      case 'explore': return 'Live a Happy Life';
      case 'reflect': return 'Live a Happy Life';
      case 'grow': return 'Live a Happy Life';
      case 'profile': return 'Live a Happy Life';
      default: return 'Live a Happy Life';
    }
  };

  return (
    <div className="min-h-screen bg-bg selection:bg-accent/20">
      <div className="max-w-md mx-auto relative min-h-screen">
        <Header title={getTitle()} showStreak={screen !== 'profile'} />
        
        <main className="pt-2">
          <AnimatePresence mode="wait">
            <motion.div
              key={screen}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
            >
              {renderScreen()}
            </motion.div>
          </AnimatePresence>
        </main>

        <Navbar active={screen} setScreen={setScreen} />
      </div>
    </div>
  );
}
