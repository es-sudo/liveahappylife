import { Home, Compass, MessageSquare, TrendingUp, User, Bell, Search, ChevronRight, Crown, X, Heart, ArrowLeft, Eye, EyeOff, Share2, BookOpen, Pencil, Trash2, Plus, ChevronDown, Camera, Sun, Moon, BarChart2, Calendar, Image as ImageIcon } from 'lucide-react';
import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from '@/src/lib/utils';
import * as api from '@/src/lib/api';

// ─── Types ────────────────────────────────────────────────────────────────────
type Screen = 'home' | 'explore' | 'reflect' | 'grow' | 'journal' | 'profile';
type AppView = 'auth' | 'onboarding' | 'app';
type Quote = { id: number; quote_text: string; author: string };
type Category = typeof CATEGORIES[number];

// ─── Constants ────────────────────────────────────────────────────────────────
const MOODS = [
  { emoji: '😠', label: 'Angry',   image: 'https://images.unsplash.com/photo-1518173946687-a4c8892bbd9f?auto=format&fit=crop&q=80&w=800' },
  { emoji: '😔', label: 'Sad',     image: 'https://images.unsplash.com/photo-1447752875215-b2761acb3c5d?auto=format&fit=crop&q=80&w=800' },
  { emoji: '😐', label: 'Neutral', image: 'https://images.unsplash.com/photo-1469474968028-56623f02e42e?auto=format&fit=crop&q=80&w=800' },
  { emoji: '🙂', label: 'Okay',    image: 'https://images.unsplash.com/photo-1465146344425-f00d5f5c8f07?auto=format&fit=crop&q=80&w=800' },
  { emoji: '😊', label: 'Happy',   image: 'https://images.unsplash.com/photo-1470252649378-9c29740c9fa8?auto=format&fit=crop&q=80&w=800' },
];

const CATEGORIES = [
  { id: 1,  title: 'Emotional Wellbeing',    emoji: '🌿', image: '/emotional-wellbeing.png' },
  { id: 2,  title: 'Personal Growth',        emoji: '🚀', image: 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?auto=format&fit=crop&q=80&w=600' },
  { id: 3,  title: 'Relationships',          emoji: '🤝', image: '/relationships.png' },
  { id: 4,  title: 'Life Transitions',       emoji: '⏳', image: '/life-transitions.png' },
  { id: 5,  title: 'Mindfulness',            emoji: '🧘', image: '/mindfulness.png' },
  { id: 6,  title: 'Self Love',              emoji: '💖', image: '/self-love.png' },
  { id: 7,  title: 'Boundaries',             emoji: '🛡️', image: '/boundaries.png' },
  { id: 8,  title: 'Anxiety & Overthinking', emoji: '🌊', image: '/anxiety.png' },
  { id: 9,  title: 'Gratitude & Joy',        emoji: '✨', image: 'https://images.unsplash.com/photo-1518173946687-a4c8892bbd9f?auto=format&fit=crop&q=80&w=600' },
  { id: 10, title: 'Self Worth',             emoji: '🌟', image: '/self-worth.png' },
];

const PREMIUM_FEATURES = [
  { icon: '☀️', title: 'Morning Intention',      desc: 'Begin each day with a guiding thought, crafted by you' },
  { icon: '🌙', title: 'Evening Wind-Down',       desc: 'Gently close your day with reflection and gratitude' },
  { icon: '📊', title: 'Weekly Check-In Report',  desc: 'See your emotional patterns across the week' },
  { icon: '📅', title: 'Monthly Growth Wrap',     desc: 'Celebrate how much you\'ve grown this month' },
  { icon: '🖼️', title: 'Vision Board Builder',   desc: 'Bring the life you\'re creating to life, visually' },
];

const ONBOARDING_REASONS = [
  { emoji: '🌿', label: 'Emotional Wellbeing' },
  { emoji: '🚀', label: 'Personal Growth' },
  { emoji: '🤝', label: 'Relationships' },
  { emoji: '⏳', label: 'Life Transitions' },
  { emoji: '🧘', label: 'Mindfulness' },
];

const NOTIFICATION_TIMES = [
  { label: '7 AM', value: '07:00' },
  { label: '8 AM', value: '08:00' },
  { label: '9 AM', value: '09:00' },
  { label: '10 AM', value: '10:00' },
];

const DEFAULT_IMAGE = '/quote-bg.png';
const VAPID_PUBLIC_KEY = 'BMfmkCB-1B_N3JAf_12sJu5owDVE2PLYLNDhP-EltcA8RGY1xX51xJ48hoA80P-z_JYKugE9ypnywmhbpa0882U';

const CATEGORY_DATA: Record<string, {
  heroImage: string;
  articles: { title: string; body: string[] }[];
  challenges: string[];
  reflectionQuestions: string[];
}> = {
  'Emotional Wellbeing': {
    heroImage: "/emotional-wellbeing.png",
    articles: [
      {
        title: "Why your feelings deserve more than a quick fix",
        body: [
          "We live in a world that quietly teaches us to rush through feelings. To 'cheer up,' to 'look on the bright side,' to get back to being fine as quickly as possible. But feelings aren't problems to be solved — they're signals. They're your inner world asking you to pay attention.",
          "The truth is that when we push feelings away before we've really heard them, they don't disappear. They go underground. They show up later as tension, irritability, exhaustion, or a quiet numbness that we can't quite explain. Sitting with a feeling — even for just a few minutes — is one of the most courageous things you can do.",
          "This doesn't mean wallowing. It means allowing. Giving yourself permission to say 'I feel sad today' without immediately following it with 'but I shouldn't.' Your emotions are not inconveniences. They are part of what makes you human, and what makes your life rich and real.",
          "So today, if something arises — a wave of anxiety, a flicker of grief, an unexpected burst of joy — let yourself feel it fully. You don't have to fix it. You just have to let it be true for a moment. That is enough.",
        ],
      },
      {
        title: "The kindness you don't let yourself receive",
        body: [
          "Many of us are generous with kindness toward others but instinctively deflect it when it comes back to us. Someone says something warm and we brush it off, minimise it, or immediately redirect the credit. We say 'it was nothing' when it wasn't nothing at all.",
          "This habit of deflecting kindness often has roots in something older — a quiet belief that we haven't quite earned care, or that accepting it makes us vulnerable in some way we're not ready for. But there is a cost to this constant deflection. Over time, it leaves us feeling unseen, even when the people around us are actively trying to see us.",
          "Receiving kindness is a skill. It requires a kind of bravery — the willingness to let something good actually land. To say 'thank you' and mean it, without immediately adding a 'but' or a 'you're too kind.' To let a compliment sit with you for a moment instead of batting it away.",
          "The next time someone offers you something warm — a word of appreciation, a gesture of care, a simple 'I love you' — try to receive it. Let it in. You are allowed to be on the receiving end of kindness. You are worth it, even when a part of you struggles to believe that.",
        ],
      },
      {
        title: "When 'I'm fine' becomes a habit",
        body: [
          "'I'm fine.' Two words that carry so much inside them. Sometimes it's true — we really are fine. But often, 'I'm fine' is a reflex, a social habit, a way of keeping the conversation at the surface so we don't have to go anywhere more uncertain.",
          "When we say we're fine out of habit, we gradually lose touch with what we actually feel. The question 'how are you?' starts to feel rhetorical. We stop expecting it to be a real question, and so we stop giving real answers — even to ourselves.",
          "There is a gentle courage in breaking this habit. Not in dramatic confession or emotional oversharing, but in allowing yourself to be a little more honest when someone asks how you are. To say 'honestly, I've been a bit low this week' or 'I'm feeling stretched thin.' To let your actual experience matter enough to name.",
          "You don't have to perform wellness. You don't have to be 'fine' all the time. Real connection — with others and with yourself — begins when you make room for the full, complicated, honest truth of how you actually are.",
        ],
      },
    ],
    challenges: [
      "The next time a feeling arises today, pause for three slow breaths before reacting. Just notice it, name it, and let it be there without trying to change it.",
      "Set a two-minute timer and write every feeling you've had today without judging any of them. Just let them exist on paper.",
      "Place one hand on your heart and ask yourself: 'What am I actually feeling right now?' Sit with whatever answer arrives.",
    ],
    reflectionQuestions: [
      "What emotion have you been pushing aside lately that deserves your gentle attention?",
      "When did you last feel truly at peace — and what was present in that moment?",
      "If your heart could speak freely right now, what would it most want you to know?",
      "What feeling have you been labelling as 'too much' that actually makes complete sense?",
    ],
  },
  'Personal Growth': {
    heroImage: "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?auto=format&fit=crop&q=80&w=1200",
    articles: [
      {
        title: "The quiet courage of becoming",
        body: [
          "Growth rarely announces itself. It doesn't arrive with fanfare or a clear before-and-after. Most of the time, it sneaks in quietly — in the moment you catch yourself responding differently than you used to, or realising you no longer need the thing you once thought you couldn't live without.",
          "We tend to celebrate dramatic transformation. The big career change, the bold move, the complete reinvention. But the real work of becoming is far more ordinary. It happens in the small decisions: the morning you choose rest over hustle, the conversation where you speak your truth instead of going quiet, the day you decide that your worth isn't something you have to earn.",
          "It's worth saying honestly: growth is not linear. There will be weeks where you feel like you've slipped back into old patterns, old fears, old smallness. This isn't failure. This is how it works. The spiral doesn't go backwards — even when it feels that way, you are carrying new wisdom with you.",
          "So be patient with yourself. The version of you that you're becoming is worth the slow, imperfect, beautiful journey it takes to get there.",
        ],
      },
      {
        title: "What rest has to teach you",
        body: [
          "There is a story many of us have quietly absorbed about rest: that it is the thing you earn after you've worked hard enough, the reward at the end of a productive day. Under this story, resting when there is still so much to do feels like failure. Like falling behind. Like weakness.",
          "But rest is not the opposite of growth. Rest is part of the process. The body heals during sleep. The mind integrates what it has learned in moments of stillness. Creativity doesn't come from relentless effort — it often appears in the pause after sustained attention. Rest is where the deeper processing happens.",
          "There is also something else rest can teach you, something more subtle. When you stop doing, you begin to notice who you are without the doing. Without the busyness and the productivity and the constant forward movement, you meet something quieter in yourself. And sometimes that quiet self has important things to say that the busy self never has the space to hear.",
          "So if you're tired today — genuinely, bone-deep tired — perhaps that is not a message to push harder. Perhaps it is an invitation to stop. To rest. To trust that something valuable will emerge from the stillness, even if you cannot see it yet.",
        ],
      },
      {
        title: "The version of you that's already enough",
        body: [
          "There is a version of yourself you're always working toward. The one who has figured it all out, reached the goals, processed the patterns, and arrived somewhere solid and serene. This future self hovers just ahead of you, always slightly out of reach, always just a little more healed or organised or brave than you are right now.",
          "The problem with always reaching toward a future self is that it implicitly tells the present self that it isn't quite enough yet. That worthiness is conditional. That you can rest in yourself once you've become someone else. This is a gentle trap, and many of us live inside it without realising.",
          "The truth is more radical and more tender than self-improvement culture usually admits: you are not a project to be completed. You are a person who is already, in this moment, enough — not perfect, not finished, but genuinely, fully enough. Your worth is not upstream of your progress.",
          "Growth is still real. Change is still possible. But it feels different — lighter, more sustainable — when it comes from a place of already being enough rather than a place of not-yet-enough. You are allowed to want more and be enough. Both are true, right now.",
        ],
      },
    ],
    challenges: [
      "Write down one thing you've learned about yourself in the last 30 days — even if it feels small or ordinary. Acknowledge it.",
      "Identify one old belief about yourself you are in the process of quietly letting go. Write it down, then write what you're replacing it with.",
      "Do one small thing today that the version of you from a year ago would have been too afraid to do.",
    ],
    reflectionQuestions: [
      "Where in your life are you already growing, even if it doesn't feel dramatic yet?",
      "What is one quality you have grown into this year that your past self would genuinely admire?",
      "What belief about yourself are you slowly, quietly unlearning?",
      "Where in your life is fear disguising itself as logic right now?",
    ],
  },
  'Relationships': {
    heroImage: "/relationships.png",
    articles: [
      {
        title: "How to show up for others without losing yourself",
        body: [
          "There is a particular kind of exhaustion that comes not from doing too much, but from giving too much of yourself away. From saying yes when you meant no, from absorbing other people's pain as if it were your own responsibility to carry, from being so focused on how others are feeling that you forget to check in with yourself.",
          "Showing up for people you love is one of the most beautiful things a person can do. But there is a difference between presence and disappearance. Real love — the sustainable kind — asks you to stay connected to yourself even while you are being fully there for someone else.",
          "This means checking in before you give. Asking yourself: do I have capacity for this right now? It means knowing that sometimes the most loving thing you can offer is honesty rather than comfort. It means trusting that a relationship strong enough to hold you can also handle you saying 'I need a moment too.'",
          "You cannot pour endlessly from an empty cup — this is not a cliché, it is a quiet truth. Taking care of yourself is not a selfish act. It is what makes you capable of genuine, lasting love.",
        ],
      },
      {
        title: "The art of being truly heard",
        body: [
          "We talk a great deal about communication in relationships, but we talk much less about listening. Real listening — the kind that makes someone feel truly received — is rarer than we might imagine. And it is one of the most powerful gifts you can offer another person.",
          "Most of the time, when someone is talking to us, we are listening with half our attention while the other half is composing our response. We wait for a pause so we can fill it. We want to relate, to share our own version of the experience, to offer a solution or a reassurance. All of this is human and understandable. But it is not quite listening.",
          "Genuine listening looks different. It means letting go of the urge to fix or respond, and simply being present with what the other person is saying. It means making real eye contact. It means asking 'tell me more' rather than offering your own story. It means letting silences exist without rushing to fill them.",
          "When someone feels truly listened to, something shifts for them. They feel less alone. More understood. Cared for in a way that goes deeper than words. You can give this to someone today, and it costs you nothing but your full attention — which is, in the end, everything.",
        ],
      },
      {
        title: "When distance grows between people you love",
        body: [
          "It doesn't always happen dramatically. Sometimes the distance grows quietly — a month of less contact, a few conversations that felt like they stayed on the surface, a sense that you're both busy in different directions. You look up one day and realise that someone you love feels further away than they used to.",
          "This kind of drift is more common than anyone admits. Life is full, people change, priorities shift. Sometimes a relationship that once felt close just needs to be tended to again — reached for consciously, with a bit of the intentionality that easy closeness used to provide on its own.",
          "Reaching out when you feel distance can feel vulnerable. You don't know if the other person feels it too, or if it's just you. You might fear rejection or awkwardness. But often, what happens when you reach out is simply this: warmth. Relief. The other person was waiting too, hoping someone would begin.",
          "Not all drift is fixable, and not every relationship is meant to remain close forever. But some are worth the reach. A simple message, an honest conversation, an invitation to start again — sometimes that is all a relationship needs to close the gap that life quietly opened.",
        ],
      },
    ],
    challenges: [
      "Reach out to one person today — not to vent, not to fix anything — just to say you're thinking of them.",
      "Before a conversation today, take a moment to check in with yourself: 'Am I able to be fully present right now?' Give yourself permission to be honest about the answer.",
      "Write down the name of someone you've been meaning to reconnect with. Send them one small message today.",
    ],
    reflectionQuestions: [
      "Who in your life makes you feel most like yourself? Have you told them that recently?",
      "Is there a relationship in your life that needs a gentle, honest conversation?",
      "Where might you be giving from an empty place rather than a full one?",
      "Who are you still holding something against? What would it feel like to gently let it go?",
    ],
  },
  'Life Transitions': {
    heroImage: "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&q=80&w=1200",
    articles: [
      {
        title: "What endings are quietly teaching you",
        body: [
          "There is something the world doesn't often tell us about endings: they are not just losses. They are also information. They show us what we valued, what we outgrew, what we were brave enough to walk away from, and sometimes — what we loved more than we knew.",
          "We are rarely in just one transition. Most of us are navigating several at once — a career that's shifting, a relationship that's changing shape, an identity that no longer quite fits. This can feel disorienting, like the ground beneath you is uncertain. It is uncertain. And you are walking on it anyway. That takes more courage than you might be giving yourself credit for.",
          "The strange gift of in-between times is that they create space. When the old chapter has closed and the new one hasn't fully begun, there is a rare opportunity to ask: who do I want to be in this next part? What do I want to carry forward, and what am I finally ready to leave behind?",
          "You don't have to have the answers today. You just have to stay open, stay honest, and trust that you are not lost — you are mid-journey.",
        ],
      },
      {
        title: "Staying grounded when everything is shifting",
        body: [
          "Change often arrives in clusters. It doesn't wait patiently for you to finish processing one shift before presenting you with the next. Jobs change, relationships reshape themselves, homes are left behind, and sometimes several of these things happen within the same difficult season. The ground can feel genuinely uncertain under your feet.",
          "In times like this, the instinct is often to reach for control — to make a plan, fill the calendar, keep moving so that the discomfort can't quite catch up with you. This strategy works up to a point. But it can also exhaust you, and sometimes it prevents the very processing that the transition is asking for.",
          "What actually helps during periods of change is not eliminating uncertainty, but finding small anchors within it. A morning routine you can rely on. A person who stays consistent. A practice that keeps you in contact with yourself — writing, moving, sitting quietly. These are not solutions. They are just things that help you feel like yourself when so much else is unfamiliar.",
          "You don't need to have the next chapter figured out. You just need enough ground beneath your feet for today. And usually, that is exactly what is available — one solid day's worth of ground, which is enough.",
        ],
      },
      {
        title: "The in-between: how to live in the waiting",
        body: [
          "There is a particular kind of discomfort that lives in the space between chapters. When one thing has ended and the next hasn't yet arrived. When you've left but haven't quite arrived. When you know the old way doesn't fit anymore but the new way isn't yet visible. This is the in-between, and it asks more of us than almost any other human experience.",
          "We are not well-taught to be in the in-between. The stories we're given celebrate the arrival — the new job, the new relationship, the breakthrough that makes everything make sense. We're not often told how to inhabit the uncomfortable, uncertain, suspended space before that. But it is a real and important place, and you don't have to escape it as fast as possible.",
          "What if the waiting is not empty time? What if it is, quietly, some of the most important time — the space where old identities loosen and new ones begin to take shape, where you find out who you are when the scaffolding of routine and certainty is removed? The in-between can be generative, if you stop fighting it long enough to listen to what it's offering.",
          "You don't need to have arrived to deserve peace. You are allowed to not know yet. You are allowed to be in-between. Be gentle with yourself in this space. It won't last forever, and you will not be lost in it — not if you stay honest, stay connected, and trust that the next chapter is already taking shape.",
        ],
      },
    ],
    challenges: [
      "Write down one thing you're leaving behind and one thing you're moving toward. Hold both with equal kindness — the ending and the beginning both deserve your respect.",
      "Name the transition you're in the middle of right now. Write it down plainly, without judgement. Simply seeing it clearly can take away some of its power over you.",
      "Do one small thing today that belongs to your next chapter, not your last one.",
    ],
    reflectionQuestions: [
      "What is this season of change quietly trying to teach you about who you're becoming?",
      "What chapter of your life are you bravely closing right now — and what does it deserve from you before it ends?",
      "What new version of yourself is quietly asking to be given a chance?",
      "What has a recent ending taught you about what truly matters to you?",
    ],
  },
  'Mindfulness': {
    heroImage: "/mindfulness.png",
    articles: [
      {
        title: "Coming home to the present moment",
        body: [
          "Mindfulness has a reputation for being complicated — something that requires the right cushion, the right app, the right amount of quiet. But at its heart, it is almost embarrassingly simple. It is just the practice of noticing what is actually happening, right now, instead of living one step ahead in your thoughts.",
          "Most of us spend the majority of our waking hours somewhere other than the present. We're replaying yesterday's conversation, rehearsing tomorrow's difficult email, cataloguing everything we haven't yet done. The mind wanders. This is not a flaw — it is what minds do. The practice is not to stop this from happening, but to notice when it does, and gently come back.",
          "The present moment is always available to you. It does not require anything to be different than it is. The sound of rain, the warmth of a cup in your hands, the feeling of your feet on the floor — these are all doorways. Small, ordinary, always open.",
          "You don't need to meditate for hours. You just need to return, again and again, to whatever is actually here. That returning — that is the whole practice.",
        ],
      },
      {
        title: "Your relationship with your phone is telling you something",
        body: [
          "Most of us check our phone before we've fully woken up. We reach for it in the small pauses — the lift, the queue, the thirty seconds between tasks. We pull it out mid-conversation without thinking. This isn't a moral failing. It is simply a habit, shaped by incredibly sophisticated design, that has quietly settled into the fabric of our days.",
          "But here's what's worth noticing: when do you most often reach for your phone? Is it when you're bored? When you're anxious? When you want a small hit of stimulation to fill a moment of quiet? Our phone habits are often less about the phone and more about our relationship with stillness, discomfort, and the present moment.",
          "This is not an argument for throwing your phone into a lake. It's an invitation to become a curious observer of your own patterns. To notice what's happening in you just before you reach for the screen — what feeling you're moving toward, and what feeling you're trying to move away from.",
          "Sometimes the most mindful thing you can do is simply pause before you unlock. Just a breath. Ask: 'Am I reaching for this because I need to, or because something inside me doesn't want to sit with what's here?' The answer, whatever it is, will tell you something worth knowing.",
        ],
      },
      {
        title: "How to make ordinary moments feel like enough",
        body: [
          "We tend to photograph the remarkable. The holiday, the celebration, the beautiful plate of food, the golden hour. We mark the moments that feel worth saving. And in doing so, we quietly teach ourselves that the unmarked moments — the ordinary Tuesday afternoon, the regular cup of coffee, the unremarkable commute — are just filler. Time to get through on the way to something worth having.",
          "But most of life is made of ordinary moments. If we wait for the remarkable ones to actually show up — to actually be present rather than just moving through — we spend most of our lives half-here. Present in the highlights, absent in the everyday. And that everyday is, by volume, most of what we're given.",
          "There is a quality of attention that makes ordinary things feel like enough. Not extraordinary — just enough. The warmth of the shower in the morning. The way someone you love laughs. The feeling of clean sheets at the end of a long day. These are not lesser things. They are the texture of your actual life.",
          "You don't have to manufacture wonder. You just have to slow down enough to notice what's already there. The ordinary is not the consolation prize. Often, it is the gift.",
        ],
      },
    ],
    challenges: [
      "Take five minutes today to do one thing with your complete, unhurried attention — a cup of tea, a short walk, washing your hands. No phone, no background noise. Just that.",
      "Three times today, pause and take three conscious breaths. Notice the physical sensation of the air entering and leaving. That's the whole practice.",
      "When you next feel your mind racing ahead, gently name five things you can physically see right now. Let them anchor you back.",
    ],
    reflectionQuestions: [
      "Right now, in this moment — what do you actually notice when you slow down and look?",
      "Where in your day today were you most fully, completely present?",
      "What does stillness feel like in your body? Can you find even a small pocket of it right now?",
      "What thoughts keep pulling you out of the present — and what would it feel like to simply notice them, without following them?",
    ],
  },
  'Boundaries': {
    heroImage: "/boundaries.png",
    articles: [
      {
        title: "Why limits are an act of love, not rejection",
        body: [
          "Somewhere in the messages many of us absorbed growing up is a quiet equation: being a good person means being available. It means saying yes, making things easier for others, and never being the one who disappoints. Under this story, a limit feels like selfishness — like a door you are slamming in someone's face.",
          "But a limit is not a wall between you and the people you love. It is the very thing that makes real love sustainable. When you know what you need, when you can name what you can and cannot give — and when you can say so honestly — your relationships become real. They rest on truth rather than on quiet resentment.",
          "Think of the times you have said yes when you meant no. Where did that energy come from? What did it cost you? And more quietly — did it actually serve the other person as well as an honest conversation might have? Often the yes that comes from fear of disappointing someone eventually leaks out as irritability, withdrawal, or exhaustion that no one can quite explain.",
          "Saying 'I can't give this right now' is not failure. It is honesty. And honest relationships — where both people can be real about what they carry and what they cannot — are the ones that last. Your limits protect the love. That is not rejection. That is care.",
        ],
      },
      {
        title: "What happens when we never say no",
        body: [
          "When we never say no, something gradually happens to us. At first it is barely noticeable — a little more tired than usual, a slightly tighter feeling somewhere in the chest. But over time, the person who never says no starts to disappear. Not dramatically. Just slowly, quietly, piece by piece.",
          "We start to lose contact with what we actually want, because want gets buried under obligation. We lose the ability to enjoy what we give, because giving has stopped being a choice. We lose the ease in our relationships because they have become transactional — even if no one has named it that.",
          "The thing nobody says clearly enough is that being limitless is not generosity. It is self-abandonment wearing generosity's clothes. True generosity comes from overflow — from a person who is full enough to give freely, not one who is scraped empty and still trying to offer more.",
          "If you have been saying yes to everything, this is a gentle invitation to ask: what would you say no to, if you truly believed that was allowed? The answer might surprise you. And what you do with it might change more than you expect.",
        ],
      },
      {
        title: "The difference between walls and limits",
        body: [
          "There is an important distinction that gets blurred when we talk about limits: the difference between a wall and a boundary. A wall is built from fear. It keeps everyone out — even the people who are safe, even the love that is real. It protects, yes, but it also isolates. Walls are what we build when we don't trust that softer limits will be respected.",
          "A limit is different. A limit is a knowing. It is a clear sense of what is yours to carry and what is not, of what you are willing to give and what costs more than you have. It doesn't shut people out — it tells them how to come in. And paradoxically, it makes closeness feel safer, not further away.",
          "People with healthy limits are often the most genuinely present people in a room. They are not distracted by resentment or depleted by overcommitment. They are there because they chose to be. Their yes means something, because their no also means something.",
          "If you find yourself pulling away, shutting down, going quiet and distant — it may be worth asking whether what you actually need is not more distance but clearer limits. Walls are what we build when we don't believe limits are available. Most of the time, they are.",
        ],
      },
    ],
    challenges: [
      "Identify one thing you agreed to this week that you didn't have capacity for. Write what an honest response would have looked like.",
      "Say no to one small thing today. Notice how it feels in your body before, during, and after.",
      "Write down one area of your life where you consistently overextend yourself. What does it cost you? What need does it serve?",
    ],
    reflectionQuestions: [
      "Where in your life are you saying yes when your whole body is saying no?",
      "What would you protect more fiercely if you believed your own needs genuinely mattered?",
      "Is there a relationship where you've been giving more than feels honest — and what would you say if you trusted it was safe?",
      "What does the word 'no' mean to you emotionally, and where did that meaning come from?",
    ],
  },
  'Anxiety & Overthinking': {
    heroImage: "/anxiety.png",
    articles: [
      {
        title: "What your anxious mind is actually trying to do for you",
        body: [
          "Anxiety gets a lot of bad press, and not without reason. It can be exhausting, relentless, and sometimes completely disproportionate to what is actually happening. But before we talk about quietening it, it might be worth pausing to understand it — because anxiety, at its core, is not a malfunction. It is a protective system doing its job.",
          "The anxious mind scans the horizon for danger. It rehearses worst-case scenarios so you won't be caught off guard, and keeps you on alert so nothing slips through the cracks. For the part of your brain responsible for survival, this is excellent strategy. The problem is that it applies the same urgency to a difficult email as it does to genuine physical threat.",
          "Understanding this doesn't make the anxiety disappear. But it can change your relationship with it. Instead of fighting the feeling or telling yourself you shouldn't be this way, you can try acknowledging it: 'There's a part of me that's trying to protect me right now. I see it.' This small shift — from resistance to acknowledgement — often creates more calm than any amount of talking yourself out of it.",
          "You cannot argue anxiety into silence. But you can hold it with a little more compassion, and in doing so, give it a little less room to run.",
        ],
      },
      {
        title: "When thinking becomes a way of not feeling",
        body: [
          "For many people who struggle with anxiety, thinking is not simply a neutral activity. It is a coping strategy. When something feels uncertain or painful, the mind reaches for thinking the way another person might reach for distraction — as a way of managing something it doesn't quite know how to hold.",
          "The problem is that overthinking rarely solves the thing it is trying to solve. It circles and analyses and scenario-plans, but the original discomfort — the grief, the fear, the tenderness — remains untouched beneath all that activity. All that mental effort is not processing the feeling. It is going around it.",
          "If you notice that your mind spirals when something emotionally significant is happening, it might be worth asking what feeling the thinking is protecting you from. Not to force yourself to feel it dramatically, but just to notice it. To say, quietly: 'There is something here that hurts.'",
          "Often the spiral slows significantly when we stop trying to think our way through and simply allow ourselves to feel what is actually present. Feeling it, even briefly, usually does more than hours of analysis.",
        ],
      },
      {
        title: "How to come back when your mind has run ahead",
        body: [
          "Anxiety tends to live in the future. It is almost never about right now — it is about what might happen, what could go wrong, what you might have missed, what the worst-case scenario looks like from here. And once the mind starts down that path, it can be remarkably difficult to find your way back.",
          "The most reliable anchor to the present is the body. Not because the body is free from anxiety — it very much isn't — but because the body can only be in right now. You cannot feel your feet on the floor in the future. You cannot feel the temperature of the air in your lungs somewhere that hasn't happened yet. Your senses are always, always here.",
          "This is why so many grounding techniques involve physical sensation: running cold water over your hands, pressing your feet flat on the floor, noticing five things you can see. These practices aren't magic. They are simply redirecting your nervous system from an imagined future to an actual present — and an actual present is almost always less terrible than the one your anxiety has constructed.",
          "If you can practise one thing for anxious spirals: come back to your body. Breathe slowly. Feel the ground beneath you. You are here. Right now, in this moment, you are okay.",
        ],
      },
    ],
    challenges: [
      "The next time you notice yourself spiralling, pause and write: what am I actually feeling beneath these thoughts? Name the feeling without analysis.",
      "Set a 10-minute 'worry window' today. Write everything anxious in that time. When it ends, close the notebook and return to the present.",
      "Press both feet flat on the floor, take three slow breaths, and name five things you can physically see right now. Notice how your nervous system responds.",
    ],
    reflectionQuestions: [
      "What is your mind most often anxious about — and how much of that has ever actually come true?",
      "When you notice yourself overthinking, what feeling might you be circling around without quite landing in?",
      "What would it feel like to trust yourself to handle whatever comes, rather than needing to predict it in advance?",
      "Where in your body do you first feel anxiety arriving? What does it need from you in that moment?",
    ],
  },
  'Gratitude & Joy': {
    heroImage: "https://images.unsplash.com/photo-1518173946687-a4c8892bbd9f?auto=format&fit=crop&q=80&w=1200",
    articles: [
      {
        title: "The quiet practice of noticing what's already good",
        body: [
          "There is a version of gratitude that gets talked about as though it is a performance — a daily list of three things, a forced positive spin on everything that happens. And while these practices have real value, they can feel hollow if we approach them as obligations rather than as genuine openings.",
          "Real gratitude is quieter than that. It is the momentary pause when you notice something that is already good — the warmth of a cup in your hands, the fact that someone you love called today, the light coming through a window at a certain hour. It doesn't require suffering to be minimised or a careful accounting of how things could be worse. It just requires a moment of honest noticing.",
          "Research consistently shows that people who practise gratitude regularly tend to feel happier, more connected, and more resilient. More interestingly, it seems to actually change what the brain attends to over time — training your attention to look for what is good rather than defaulting to what is wrong. It is not positive thinking. It is attention training.",
          "You don't have to manufacture something to feel grateful for. You just have to pause long enough to notice what is already there. Most days, if you look, there is something.",
        ],
      },
      {
        title: "Why joy feels so hard to trust",
        body: [
          "Some people find joy surprisingly difficult to inhabit. They catch themselves feeling good and almost immediately begin to worry — that it won't last, that something will go wrong, that they shouldn't let themselves settle into it too deeply. This can look like superstition, but it is usually something older: a learned guardedness, a way of trying to protect against disappointment.",
          "If something difficult happened when you were open, happy, and unguarded — a loss, a betrayal, an unexpected blow — part of you may have concluded that joy is dangerous. That it's safer to stay a little braced, a little watchful, a little outside the warmth rather than fully in it. And for a while, that protected you.",
          "But the cost of not letting yourself feel joy is significant. It doesn't actually protect you from loss — it just means you spend less of your life in the light. Joy is not a vulnerability to be managed. It is a fundamental part of what makes life feel worth living.",
          "You are allowed to feel good. You are allowed to be happy without immediately steeling yourself for the other shoe to drop. Joy doesn't have to be earned or rationed. It can just be — here, now, yours.",
        ],
      },
      {
        title: "Gratitude as resistance",
        body: [
          "In a world that profits from your dissatisfaction — that constantly tells you more is available and you don't yet have it — choosing to be genuinely grateful for what you have is a quietly radical act.",
          "Gratitude says: this is enough. Not as resignation or giving up on growth or change — but as a genuine recognition that what is here, right now, has real value. That the life you are living, with all its imperfection and uncertainty, contains something worth honouring.",
          "This is different from toxic positivity, which dismisses genuine pain. Gratitude can coexist with hard things. In fact, it is often most powerful when held alongside difficulty — the ability to say 'this is hard, and I am also grateful for this specific thing' is one of the most resilient stances a human being can take.",
          "The practice of gratitude isn't about pretending everything is fine. It is about refusing to let what is wrong be the only thing you see. In that refusal is something that looks a lot like freedom.",
        ],
      },
    ],
    challenges: [
      "Write down three specific moments from today — not achievements, just moments — that had some small quality worth noticing. Be specific and honest.",
      "Tell one person today exactly what you appreciate about them. Not a vague compliment — something particular and true.",
      "Find one ordinary thing in your day today and give it your full attention for sixty seconds. Let it be enough.",
    ],
    reflectionQuestions: [
      "What is something you have that you often take for granted — and what would it feel like to genuinely acknowledge it today?",
      "Is there something in your current life you're not letting yourself fully enjoy? What is stopping you?",
      "When did you last feel genuine, uncomplicated joy — and what was present in that moment?",
      "What one small thing happening in your life right now deserves more of your gratitude than it has been receiving?",
    ],
  },
  'Self Worth': {
    heroImage: "/self-worth.png",
    articles: [
      {
        title: "You are not what you produce",
        body: [
          "Somewhere along the way, many of us learned to measure our worth in output. In productivity, accomplishment, and usefulness to others. We feel good about ourselves on the days we get a lot done, and vaguely guilty — almost like we've taken something that wasn't ours — on the days we haven't. Rest feels like debt. Stillness feels like failure.",
          "Your worth as a person has nothing to do with what you produce. Not with how much you earn, how much you create, how many people you help, or how much you accomplish. These things matter in various ways — but they are not what makes you deserving of love, care, and dignity. You were those things before you did a single useful thing in your life.",
          "The exhausting thing about basing your worth on output is that it has no floor. There is always more that could be done, a higher bar, someone doing more with less. Under this measure, you can never quite arrive. There is always a gap between what you are and what you need to be in order to finally be enough.",
          "What would it feel like to decide — not once, but again and again — that you are enough right now? Not when you achieve the thing. Not after the next milestone. Just: here, as I am, I am enough. It is a practice, not a destination. And it begins with deciding to try.",
        ],
      },
      {
        title: "Where our sense of worth comes from — and where it doesn't",
        body: [
          "Our sense of worth begins forming very early — in the messages we receive as children about what makes us lovable. Some of those messages are explicit. Others come through in what was praised and what was ignored, what was punished and what was celebrated, what we had to do or be in order to receive warmth.",
          "For many people, the message was conditional: 'You are good when you are successful, cooperative, helpful, quiet, or impressive.' And the child learns, with extraordinary efficiency, what version of themselves gets love and what version doesn't. The parts that don't get love get hidden, suppressed, or apologised for.",
          "Understanding where your sense of worth comes from doesn't mean blaming the people who shaped it. Most of them were passing on what they were taught. But it does mean recognising that the conditions you learned to put on your own worth were learned — and that means they can, slowly and with a lot of gentleness, be unlearned.",
          "You are not the version of yourself that learned to shrink in order to be safe. You are also the whole, unedited, unlabelled person underneath that learning. Getting back to that person — letting them exist without conditions — is some of the most important work a person can do.",
        ],
      },
      {
        title: "The quiet confidence of knowing your own value",
        body: [
          "Confidence is often misunderstood. The loudest person in the room is not always the most secure. The person who needs the most reassurance is not the one who knows their worth most clearly. Real self-worth often looks quieter than we expect — less performing, less justifying, less trying to prove.",
          "A person who genuinely knows their value doesn't need constant reassurance that they are good enough, because they have stopped asking the question in those terms. They have their own answer. This doesn't mean they are arrogant or indifferent to others' opinions — it means those opinions are information rather than verdict.",
          "This kind of inner security doesn't usually arrive through affirmations alone. It tends to emerge from a long and patient process of meeting yourself honestly — sitting with your real feelings, making and repairing mistakes, discovering what you actually believe rather than what you were told to believe, and gradually deciding you are someone worth knowing.",
          "You don't have to perform confidence. You don't have to wait until you feel ready. You can begin, quietly and without announcement, by simply deciding that your presence has value. That your perspective is worth something. That you are allowed to take up the space you were given.",
        ],
      },
    ],
    challenges: [
      "Write down five specific qualities you have that have nothing to do with what you produce, achieve, or do for others. Notice any resistance.",
      "Today, pay attention to any moment you apologise for taking up space — physically, verbally, emotionally. What are you apologising for, and why?",
      "Write a short letter to yourself from the perspective of someone who loves you unconditionally. What would they want you to know about your worth?",
    ],
    reflectionQuestions: [
      "What conditions have you put on your own worth — and who taught you those conditions?",
      "How do you treat yourself on days when you haven't been 'productive'? What does that tell you about how you measure your value?",
      "What part of yourself have you been most ashamed of — and what would it feel like to decide that part is also worthy of love?",
      "If your worth were not up for debate — if it were simply given — what would you do differently?",
    ],
  },
  'Self Love': {
    heroImage: "/self-love.png",
    articles: [
      {
        title: "Why self love isn't selfish",
        body: [
          "Somewhere along the way, many of us absorbed a quiet belief that putting ourselves first is wrong. That needing care, setting limits, or simply being kind to ourselves is somehow self-indulgent — a luxury we haven't earned. So we wait. We give until we're depleted, and then we wonder why we feel so far from ourselves.",
          "But here is what I want you to really hear: self love is not a reward for being good enough. It is not something you work toward once all your flaws are sorted and all your goals are achieved. It is a daily practice of treating yourself with the same basic decency you would offer a good friend — on your worst days, not just your best ones.",
          "When you take care of yourself — when you rest, when you speak to yourself gently, when you honour what you actually need — you are not taking something away from the people you love. You are becoming more capable of loving them well. The fullness in you flows outward. You cannot give what you haven't allowed yourself to receive.",
          "You are allowed to be a priority in your own life. Not the only priority. But a real one. That is not selfish. That is how you sustain the love that matters most — including the love you have for yourself.",
        ],
      },
      {
        title: "The body you're living in deserves your kindness",
        body: [
          "We spend a great deal of time with our bodies — in them, relying on them — but often without being very kind to them. We notice what they can't do, what they look like when we're being critical, what they feel like when we're in pain. We push them when they're tired, apologise for them, wish they were different.",
          "The body is not a performance. It is not a shape to be corrected or an appearance to be managed. It is the place where you live. It carries you, breathes for you, digests your food, holds your memories, and tries to keep you safe even when you're not paying attention. It is working for you right now, in more ways than you can consciously count.",
          "What would it mean to be in your body a little more kindly today? Not necessarily to love it as a project or a personal development goal, but just to offer it the basic decency of your gratitude. To notice, with some warmth, what it does rather than only ever noticing what it doesn't.",
          "Your body deserves your patience. Your rest. Your nourishment. It deserves to be moved in ways that feel good rather than punishing. It deserves the same gentle care you would offer a child or a loved one who was hurting. You are that person. Start there.",
        ],
      },
      {
        title: "Saying no as an act of love",
        body: [
          "'No' can feel like the hardest word to say. We worry it will disappoint people, make us seem difficult, damage relationships, or reveal some selfishness we're afraid is lurking beneath our helpfulness. So we say yes when we mean no. We take on things we don't have the energy for. We shrink our own needs to fit what everyone else requires.",
          "But saying no — clearly, kindly, without excessive apology — is not a withdrawal of love. It is an expression of it. When you say no to something that exceeds your capacity, you are protecting your ability to show up well for the things you've said yes to. You are being honest about what is real for you right now. You are treating both yourself and the other person with respect.",
          "There is something else worth saying: the people who truly deserve your yes are not diminished by your no. Real relationships have room for your limits. The love that matters — the kind worth keeping — can hold your honesty without breaking. If saying no honestly causes someone to withdraw their care, that is important information about the relationship.",
          "You do not have to earn love by never having limits. You do not have to be available to everyone, always, in every way. Saying no when you mean no is a quiet act of self-respect. And self-respect, practised consistently, is one of the most loving things you can do — for yourself and for the people you care about.",
        ],
      },
    ],
    challenges: [
      "Write down three things you genuinely like about yourself today — not achievements or what you've done for others, but qualities of who you actually are.",
      "Do one small thing today purely because it brings you joy or rest. Not because it's productive. Just because you deserve it.",
      "Speak to yourself about your biggest current struggle the way you'd speak to your closest friend. Write down what you'd say to them — then receive it yourself.",
    ],
    reflectionQuestions: [
      "How would you treat yourself today if you genuinely believed you were enough, exactly as you are?",
      "What part of yourself have you been most critical of lately? What would softness toward that part actually look like?",
      "What is one thing your body or mind did today that deserves your quiet gratitude?",
      "If self love were a daily practice rather than something to earn — what would you do differently this week?",
    ],
  },
};

// ─── Helpers ──────────────────────────────────────────────────────────────────
const buildWeekGrid = (apiMoods: { mood_index: number; date: string }[], todayMood: number | null) => {
  const today = new Date();
  const todayStr = today.toISOString().split('T')[0];
  const mondayOffset = (today.getDay() + 6) % 7;
  return ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((day, i) => {
    const d = new Date(today);
    d.setDate(today.getDate() - mondayOffset + i);
    const dateStr = d.toISOString().split('T')[0];
    const isToday = dateStr === todayStr;
    let moodIndex: number | null = null;
    if (isToday && todayMood !== null) moodIndex = todayMood;
    else {
      const found = apiMoods.find(m => m.date.startsWith(dateStr));
      if (found) moodIndex = found.mood_index;
    }
    return { day, mood: moodIndex !== null ? MOODS[moodIndex] : null, isToday };
  });
};

const useGreeting = () => {
  const h = new Date().getHours();
  if (h < 12) return 'Good morning';
  if (h < 17) return 'Good afternoon';
  return 'Good evening';
};

const fmtJoinDate = (iso: string) =>
  new Date(iso).toLocaleDateString('en-US', { month: 'short', year: 'numeric' });

function urlBase64ToUint8Array(base64String: string): Uint8Array {
  const padding = '='.repeat((4 - (base64String.length % 4)) % 4);
  const base64 = (base64String + padding).replace(/-/g, '+').replace(/_/g, '/');
  const rawData = window.atob(base64);
  return Uint8Array.from([...rawData].map(c => c.charCodeAt(0)));
}

async function subscribeToPush(userId: number, notifTime: string) {
  if (!('serviceWorker' in navigator) || !('PushManager' in window)) return;
  try {
    const reg = await navigator.serviceWorker.ready;
    const permission = await Notification.requestPermission();
    if (permission !== 'granted') return;
    const sub = await reg.pushManager.subscribe({
      userVisibleOnly: true,
      applicationServerKey: urlBase64ToUint8Array(VAPID_PUBLIC_KEY),
    });
    await api.savePushSubscription(userId, notifTime, sub.toJSON() as object);
  } catch (e) {
    console.error('[Push] subscription failed:', e);
  }
}

// ─── Auth Screen ──────────────────────────────────────────────────────────────
const AuthScreen = ({
  onSignupSuccess,
  onLoginSuccess,
}: {
  onSignupSuccess: (userId: number) => void;
  onLoginSuccess: (userId: number, name: string) => void;
}) => {
  const [mode, setMode] = useState<'signup' | 'login'>('signup');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPw, setShowPw] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async () => {
    setError('');
    if (!email.trim() || !password.trim()) { setError('Please fill in both fields.'); return; }
    setLoading(true);
    try {
      if (mode === 'signup') {
        const user = await api.register(email.trim(), password);
        onSignupSuccess(user.id);
      } else {
        const user = await api.login(email.trim(), password);
        onLoginSuccess(user.id, user.name);
      }
    } catch (e: any) {
      setError(e.message || 'Something went wrong. Please try again.');
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-bg flex flex-col">
      <div className="max-w-md mx-auto min-h-screen flex flex-col px-8 py-10">
        <div className="flex flex-col items-center mb-8">
          <img src="/logo.png" alt="Live a Happy Life" className="w-24 h-24 rounded-full shadow-xl mb-4 object-cover" />
          <h1 className="text-[26px] font-bold text-text-main mb-1">Live a Happy Life</h1>
          <p className="text-[14px] text-[#5a5a5a] text-center">Your daily companion for wellbeing, growth, and reflection.</p>
        </div>

        <div className="flex border-b border-card mb-7">
          {(['signup', 'login'] as const).map(m => (
            <button key={m} onClick={() => { setMode(m); setError(''); }}
              className={cn('flex-1 py-3 text-[14px] transition-all border-b-2',
                mode === m ? 'text-text-main font-semibold border-accent' : 'text-[#5a5a5a] font-medium border-transparent')}>
              {m === 'signup' ? 'Create account' : 'Sign in'}
            </button>
          ))}
        </div>

        <div className="flex flex-col gap-4 mb-5">
          <div>
            <label className="text-[12px] font-semibold text-[#5a5a5a] mb-1.5 block">Email</label>
            <input type="email" value={email} onChange={e => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="w-full bg-card rounded-2xl py-3.5 px-5 text-[14px] text-text-main border-2 border-transparent focus:border-accent/40 outline-none transition-all placeholder:text-[#5a5a5a]" />
          </div>
          <div>
            <label className="text-[12px] font-semibold text-[#5a5a5a] mb-1.5 block">Password</label>
            <div className="relative">
              <input type={showPw ? 'text' : 'password'} value={password} onChange={e => setPassword(e.target.value)}
                placeholder={mode === 'signup' ? 'At least 6 characters' : 'Your password'}
                onKeyDown={e => e.key === 'Enter' && handleSubmit()}
                className="w-full bg-card rounded-2xl py-3.5 px-5 pr-12 text-[14px] text-text-main border-2 border-transparent focus:border-accent/40 outline-none transition-all placeholder:text-[#5a5a5a]" />
              <button type="button" onClick={() => setShowPw(p => !p)} className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-300 hover:text-[#5a5a5a]">
                {showPw ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
          </div>
        </div>

        <AnimatePresence>
          {error && (
            <motion.div initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
              className="bg-red-50 border border-red-200 rounded-2xl px-4 py-3 mb-4">
              <p className="text-[13px] text-red-500 font-medium">{error}</p>
            </motion.div>
          )}
        </AnimatePresence>

        <button onClick={handleSubmit} disabled={loading}
          className="w-full bg-accent text-white py-4 rounded-2xl font-medium text-[15px] shadow-lg shadow-accent/20 active:scale-95 transition-transform disabled:opacity-70 mb-6">
          {loading ? (mode === 'signup' ? 'Creating account…' : 'Signing in…') : (mode === 'signup' ? 'Continue →' : 'Sign in')}
        </button>

        <div className="flex items-center gap-4 mb-5">
          <div className="flex-1 h-px bg-card" />
          <span className="text-[12px] text-gray-300 font-medium">or</span>
          <div className="flex-1 h-px bg-card" />
        </div>

        <div className="space-y-3">
          <button onClick={() => setError('Google sign-in is coming soon. Use email for now.')}
            className="w-full flex items-center justify-center gap-3 bg-card py-4 rounded-2xl text-[14px] font-medium text-text-main shadow-sm active:scale-95 transition-transform">
            <svg width="18" height="18" viewBox="0 0 48 48" xmlns="http://www.w3.org/2000/svg">
              <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"/>
              <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"/>
              <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"/>
              <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.18 1.48-4.97 2.31-8.16 2.31-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"/>
            </svg>
            Continue with Google
          </button>
          <button onClick={() => setError('Apple sign-in is coming soon. Use email for now.')}
            className="w-full flex items-center justify-center gap-3 bg-[#1d1d1f] text-white py-4 rounded-2xl text-[14px] font-medium shadow-sm active:scale-95 transition-transform">
            <svg width="17" height="20" viewBox="0 0 814 1000" xmlns="http://www.w3.org/2000/svg" fill="white">
              <path d="M788.1 340.9c-5.8 4.5-108.2 62.2-108.2 190.5 0 148.4 130.3 200.9 134.2 202.2-.6 3.2-20.7 71.9-68.7 141.9-42.8 61.6-87.5 123.1-155.5 123.1s-85.5-39.5-164-39.5c-76 0-103.7 40.8-165.9 40.8s-105.2-57-155.5-127C46.7 790.7 0 663 0 541.8c0-207.5 135.4-317.3 269-317.3 70.1 0 128.4 46.4 172.5 46.4 43.4 0 112.7-49.4 190.8-49.4 30.1-.1 108.2 5.7 168.4 71.4zm-234.5-172.3c29.7-35.5 50.8-84.8 50.8-134.1 0-6.9-.6-13.9-1.9-19.5-48.1 1.9-105.9 32.1-140.1 72.4-26.7 30.8-51.8 80.2-51.8 130.2 0 7.5 1.3 15 1.9 17.2 3.2.6 8.4 1.3 13.6 1.3 43.4 0 98.1-29.1 127.5-67.5z"/>
            </svg>
            Continue with Apple
          </button>
        </div>
      </div>
    </div>
  );
};

// ─── Upgrade Screen ───────────────────────────────────────────────────────────
const UpgradeScreen = ({ feature, onClose, userId, onPremiumUnlocked }: {
  feature: string; onClose: () => void; userId: number | null; onPremiumUnlocked: () => void;
}) => {
  const [selectedPlan, setSelectedPlan] = useState<'monthly' | 'annual'>('annual');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleCheckout = async () => {
    if (!userId) return;
    setLoading(true);
    setError('');
    try {
      const { url } = await api.createCheckout(userId, selectedPlan);
      window.location.href = url;
    } catch (err: any) {
      setError(err.message || 'Something went wrong. Please try again.');
      setLoading(false);
    }
  };

  return (
    <motion.div className="fixed inset-0 z-[100] flex items-end justify-center"
      initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
      <div className="absolute inset-0 bg-black/40" onClick={onClose} />
      <motion.div className="relative w-full max-w-md bg-bg rounded-t-[32px] px-6 pt-5 pb-12 shadow-2xl max-h-[92vh] overflow-y-auto"
        initial={{ y: '100%' }} animate={{ y: 0 }} exit={{ y: '100%' }}
        transition={{ type: 'spring', damping: 28, stiffness: 300 }}>
        <div className="w-10 h-1 bg-gray-200 rounded-full mx-auto mb-5" />
        <button onClick={onClose} className="absolute top-5 right-6 text-gray-300 hover:text-[#5a5a5a]"><X size={20} /></button>
        <div className="flex flex-col items-center text-center mb-6">
          <div className="w-16 h-16 bg-[#fff8ed] rounded-full flex items-center justify-center mb-4 shadow-sm">
            <Crown size={28} className="text-[#d4af37] fill-[#d4af37]" />
          </div>
          <p className="text-[10px] font-bold tracking-widest uppercase text-accent mb-2">Unlock Your Full Journey</p>
          <h2 className="text-[24px] font-bold text-text-main leading-tight mb-3">Live a Happy Life<br />Premium</h2>
          <p className="text-[14px] text-[#5a5a5a] leading-relaxed max-w-[260px]">Everything you need to show up for yourself, every single day.</p>
        </div>
        <div className="space-y-2.5 mb-6">
          {PREMIUM_FEATURES.map((f, i) => (
            <div key={i} className={cn('flex items-start gap-4 p-4 rounded-[18px]', f.title === feature ? 'bg-accent/10 border border-accent/25' : 'bg-card')}>
              <span className="text-2xl mt-0.5 shrink-0">{f.icon}</span>
              <div className="flex-1">
                <p className="text-[14px] font-semibold text-text-main">{f.title}</p>
                <p className="text-[12px] text-[#5a5a5a] mt-0.5 leading-snug">{f.desc}</p>
              </div>
              {f.title === feature && <Crown size={14} className="text-[#d4af37] fill-[#d4af37] shrink-0 mt-1" />}
            </div>
          ))}
        </div>
        <p className="text-[10px] font-bold tracking-widest uppercase text-[#5a5a5a] mb-3">Choose your plan</p>
        <div className="space-y-2.5 mb-6">
          <button onClick={() => setSelectedPlan('annual')}
            className={cn('w-full flex items-center justify-between p-4 rounded-[18px] border-2 transition-all active:scale-[0.99]',
              selectedPlan === 'annual' ? 'bg-accent/10 border-accent' : 'bg-card border-transparent')}>
            <div className="text-left">
              <div className="flex items-center gap-2 mb-0.5">
                <p className="text-[15px] font-bold text-text-main">Annual</p>
                <span className="text-[10px] font-bold bg-accent text-white px-2 py-0.5 rounded-full">BEST VALUE</span>
              </div>
              <p className="text-[12px] text-[#5a5a5a]">$5.83/month · billed $69.99/year</p>
            </div>
            <div className={cn('w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0 ml-3',
              selectedPlan === 'annual' ? 'border-accent bg-accent' : 'border-gray-200')}>
              {selectedPlan === 'annual' && <div className="w-2 h-2 rounded-full bg-white" />}
            </div>
          </button>
          <button onClick={() => setSelectedPlan('monthly')}
            className={cn('w-full flex items-center justify-between p-4 rounded-[18px] border-2 transition-all active:scale-[0.99]',
              selectedPlan === 'monthly' ? 'bg-accent/10 border-accent' : 'bg-card border-transparent')}>
            <div className="text-left">
              <p className="text-[15px] font-bold text-text-main mb-0.5">Monthly</p>
              <p className="text-[12px] text-[#5a5a5a]">$9.99/month · cancel anytime</p>
            </div>
            <div className={cn('w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0 ml-3',
              selectedPlan === 'monthly' ? 'border-accent bg-accent' : 'border-gray-200')}>
              {selectedPlan === 'monthly' && <div className="w-2 h-2 rounded-full bg-white" />}
            </div>
          </button>
        </div>
        {error && <p className="text-[12px] text-red-400 text-center mb-3 leading-snug">{error}</p>}
        <button onClick={handleCheckout} disabled={loading}
          className="w-full bg-accent text-white py-4 rounded-2xl font-medium text-[15px] shadow-lg shadow-accent/20 active:scale-95 transition-transform mb-3 disabled:opacity-70">
          {loading ? 'Redirecting to checkout…' : 'Start my premium journey →'}
        </button>
        <button onClick={onClose} className="w-full text-[13px] text-[#5a5a5a] py-2">Stay with the free version</button>
      </motion.div>
    </motion.div>
  );
};

// ─── Action Card (free feature card with chevron) ─────────────────────────────
const ActionCard = ({ icon, title, subtitle, onPress }: { icon: React.ReactNode; title: string; subtitle: string; onPress: () => void }) => (
  <button onClick={onPress} className="w-full bg-card p-6 rounded-[24px] flex justify-between items-center shadow-sm text-left active:scale-[0.98] transition-transform">
    <div className="flex items-center gap-4">
      <div className="w-14 h-14 bg-bg/70 rounded-2xl flex items-center justify-center text-accent">{icon}</div>
      <div>
        <h3 className="text-[16px] font-semibold text-text-main">{title}</h3>
        <p className="text-[12px] text-[#5a5a5a]">{subtitle}</p>
      </div>
    </div>
    <ChevronRight size={18} className="text-gray-300 shrink-0" />
  </button>
);

// ─── Premium Card (crown-locked) ──────────────────────────────────────────────
const PremiumCard = ({ icon, title, subtitle, onPress }: { icon: React.ReactNode; title: string; subtitle: string; onPress: () => void }) => (
  <button onClick={onPress} className="w-full bg-card p-6 rounded-[24px] flex justify-between items-center shadow-sm text-left active:scale-[0.98] transition-transform">
    <div className="flex items-center gap-4">
      <div className="w-14 h-14 bg-bg/70 rounded-2xl flex items-center justify-center text-accent">{icon}</div>
      <div>
        <h3 className="text-[16px] font-semibold text-text-main">{title}</h3>
        <p className="text-[12px] text-[#5a5a5a]">{subtitle}</p>
      </div>
    </div>
    <Crown size={20} className="text-[#d4af37] fill-[#d4af37] shrink-0" />
  </button>
);

// ─── Navbar ───────────────────────────────────────────────────────────────────
const Navbar = ({ active, setScreen }: { active: Screen; setScreen: (s: Screen) => void }) => {
  const isWednesday = new Date().getDay() === 3;
  const tabs: { id: Screen; label: string; icon: any; badge?: boolean }[] = [
    { id: 'home',    label: 'Home',    icon: Home },
    { id: 'explore', label: 'Explore', icon: Compass, badge: isWednesday },
    { id: 'reflect', label: 'Reflect', icon: MessageSquare },
    { id: 'grow',    label: 'Grow',    icon: TrendingUp },
    { id: 'journal', label: 'Journal', icon: BookOpen },
    { id: 'profile', label: 'Profile', icon: User },
  ];
  return (
    <div className="fixed bottom-0 left-0 right-0 bg-bg border-t border-card flex justify-around items-center h-[70px] pb-2 z-50 shadow-[0_-4px_12px_rgba(0,0,0,0.03)]">
      {tabs.map(({ id, label, icon: Icon, badge }) => {
        const isActive = active === id;
        return (
          <button key={id} onClick={() => setScreen(id)} className="flex flex-col items-center gap-0.5 relative">
            <div className={cn('p-1 rounded-xl transition-all duration-300 relative', isActive ? 'text-accent scale-110' : 'text-[#5a5a5a]')}>
              <Icon size={20} strokeWidth={isActive ? 2.5 : 2} />
              {badge && (
                <span className="absolute -top-1 -right-1 bg-accent text-white text-[8px] font-extrabold px-1.5 py-0.5 rounded-full leading-none shadow-sm">
                  New
                </span>
              )}
            </div>
            <span className={cn('text-[9px]', isActive ? 'text-accent font-semibold' : 'text-[#5a5a5a]')}>{label}</span>
          </button>
        );
      })}
    </div>
  );
};

// ─── Header ───────────────────────────────────────────────────────────────────
const Header = ({ streak = 0 }: { streak?: number }) => (
  <div className="sticky top-0 bg-bg/80 backdrop-blur-md z-40 flex justify-between items-center px-6 py-4 mb-2 relative">
    <img src="/logo.png" alt="Live a Happy Life" className="w-10 h-10 rounded-full object-cover shadow-sm" />
    <h1 className="absolute left-1/2 -translate-x-1/2 text-accent font-bold text-[18px]">Live a Happy Life</h1>
    <div className="flex items-center gap-3">
      {streak > 0 && (
        <div className="bg-accent text-white px-3 py-1 rounded-full flex items-center gap-1 shadow-sm">
          <span className="text-[12px] font-bold whitespace-nowrap">🔥 {streak}</span>
        </div>
      )}
      <Bell className="text-accent cursor-pointer" size={24} />
    </div>
  </div>
);

// ─── Streak Banner ────────────────────────────────────────────────────────────
const StreakBanner = ({ streak, onDismiss }: { streak: number; onDismiss: () => void }) => (
  <motion.div initial={{ opacity: 0, y: -12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -12 }}
    transition={{ type: 'spring', damping: 22, stiffness: 260 }}
    className="mx-6 mb-6 bg-[#fff4ec] border border-accent/20 rounded-[24px] px-5 py-4 flex items-start gap-4 shadow-sm">
    <span className="text-2xl mt-0.5">🔥</span>
    <div className="flex-1">
      <p className="text-[13px] font-bold text-text-main mb-0.5">{streak > 0 ? `Your ${streak}-day streak is waiting` : 'Start your streak today'}</p>
      <p className="text-[12px] text-[#5a5a5a] leading-snug">{streak > 0 ? 'Check in today to keep your momentum going.' : 'Check in each day to build your wellness habit.'}</p>
    </div>
    <button onClick={onDismiss} className="text-gray-300 hover:text-[#5a5a5a] mt-0.5 shrink-0"><X size={16} /></button>
  </motion.div>
);

// ─── Home Screen ──────────────────────────────────────────────────────────────
const HomeScreen = ({
  selectedMood, setSelectedMood, onPremium, userName, userId, todayIntention, onOpenIntention, onOpenWindDown, preferredCategory,
}: {
  selectedMood: number | null; setSelectedMood: (i: number) => void;
  onPremium: (f: string) => void; userName: string; userId: number | null;
  todayIntention: string | null; onOpenIntention: () => void; onOpenWindDown: () => void;
  preferredCategory?: string;
}) => {
  const greeting = useGreeting();
  const [quote, setQuote] = useState<Quote | null>(null);
  const [streak, setStreak] = useState(0);
  const [bannerDismissed, setBannerDismissed] = useState(false);
  const [copied, setCopied] = useState(false);
  const [forYouQuotes, setForYouQuotes] = useState<{ id: number; quote_text: string; author: string }[]>([]);
  const showBanner = selectedMood === null && !bannerDismissed;

  useEffect(() => {
    api.getDailyQuote().then(q => setQuote(q)).catch(() => {});
    if (userId) api.getStreak(userId).then(({ streak }) => setStreak(streak)).catch(() => {});
  }, [userId]);

  useEffect(() => {
    if (selectedMood === null) return;
    api.getMoodQuote(MOODS[selectedMood].label).then(q => setQuote(q)).catch(() => {});
    if (userId) api.saveMood(userId, selectedMood).catch(() => {});
  }, [selectedMood, userId]);

  useEffect(() => {
    if (!preferredCategory) return;
    api.getCategoryQuotes(preferredCategory).then(qs => setForYouQuotes(qs)).catch(() => {});
  }, [preferredCategory]);

  const handleShare = () => {
    if (!quote) return;
    navigator.clipboard.writeText(`"${quote.quote_text}"\n— ${quote.author}\n\nShared from Live a Happy Life`).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    });
  };

  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="pb-28">
      <div className="px-6 mb-6">
        <h2 className="text-[24px] font-bold text-text-main leading-tight mb-1">{greeting}, {userName}</h2>
        <p className="text-[#5a5a5a] text-[14px]">How are you feeling today?</p>
      </div>
      <AnimatePresence>
        {showBanner && <StreakBanner streak={streak} onDismiss={() => setBannerDismissed(true)} />}
      </AnimatePresence>
      <div className="px-6">
        {todayIntention && (
          <button onClick={onOpenIntention} className="w-full bg-[#fff4ec] border border-accent/20 rounded-[24px] px-6 py-5 mb-6 shadow-sm text-left active:scale-[0.99] transition-transform">
            <p className="text-[10px] font-bold tracking-widest uppercase text-accent mb-2">Your Intention Today</p>
            <p className="text-[15px] font-medium text-text-main leading-relaxed italic">"{todayIntention}"</p>
          </button>
        )}
        {preferredCategory && forYouQuotes.length > 0 && (
          <div className="mb-6">
            <div className="flex items-center justify-between mb-3">
              <p className="text-[10px] font-bold tracking-widest uppercase text-[#5a5a5a]">For You · {preferredCategory}</p>
            </div>
            <div className="flex gap-3 overflow-x-auto pb-2 -mx-6 px-6" style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' } as React.CSSProperties}>
              {forYouQuotes.slice(0, 5).map(q => (
                <div key={q.id} className="bg-card rounded-[18px] p-5 flex-shrink-0 shadow-sm flex flex-col justify-between gap-3 border-l-[3px] border-accent" style={{ width: 230 }}>
                  <p className="text-[13px] font-playfair italic text-text-main leading-relaxed" style={{ display: '-webkit-box', WebkitLineClamp: 4, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>"{q.quote_text}"</p>
                  <p className="text-[10px] font-bold text-[#5a5a5a] tracking-wider uppercase">{q.author}</p>
                </div>
              ))}
            </div>
          </div>
        )}
        <div className="flex justify-between items-center mb-4">
          {MOODS.map((mood, i) => (
            <button key={i} onClick={() => { setSelectedMood(i); setBannerDismissed(true); }}
              className={cn('flex flex-col items-center justify-center w-[52px] h-[52px] rounded-[14px] transition-all duration-300 shadow-sm active:scale-95',
                selectedMood === i ? 'bg-accent text-white scale-110 shadow-lg shadow-accent/20' : 'bg-card hover:scale-105')}>
              <span className="text-2xl">{mood.emoji}</span>
            </button>
          ))}
        </div>
        <div className="mb-6 min-h-[20px]">
          <AnimatePresence mode="wait">
            {selectedMood !== null
              ? <motion.p key={selectedMood} initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="text-[13px] text-accent font-medium">
                  You're feeling <span className="font-bold">{MOODS[selectedMood].label}</span> today. Here's something for you.
                </motion.p>
              : <motion.p key="p" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-[13px] text-[#5a5a5a]">
                  Tap how you're feeling to receive your daily quote.
                </motion.p>
            }
          </AnimatePresence>
        </div>
        <AnimatePresence mode="wait">
          <motion.div key={selectedMood ?? 'default'} initial={{ opacity: 0, scale: 0.97 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }}
            transition={{ duration: 0.4 }}
            className="relative rounded-[24px] overflow-hidden min-h-[280px] flex flex-col justify-end p-8 mb-8 shadow-lg group">
            <img src={selectedMood !== null ? MOODS[selectedMood].image : DEFAULT_IMAGE}
              className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-105" alt="" />
            <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />
            <div className="relative z-10">
              <div className="w-8 h-1 bg-white/70 mb-5" />
              {quote
                ? <>
                    <p className="text-[18px] font-playfair italic text-white leading-relaxed mb-4" style={{ fontFamily: "'Lora', Georgia, serif", fontStyle: 'italic' }}>"{quote.quote_text}"</p>
                    <div className="flex items-center justify-between">
                      <p className="text-[11px] text-white/70 tracking-wider uppercase">{quote.author}</p>
                      <button onClick={handleShare} className="flex items-center gap-1.5 bg-white/15 hover:bg-white/25 active:scale-95 transition-all px-3 py-1.5 rounded-full">
                        <AnimatePresence mode="wait">
                          {copied
                            ? <motion.span key="c" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-[11px] text-white font-medium">✓ Copied!</motion.span>
                            : <motion.span key="s" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-[11px] text-white/80 font-medium">Share quote</motion.span>
                          }
                        </AnimatePresence>
                      </button>
                    </div>
                  </>
                : <p className="text-white/60 text-[14px] italic">Loading your quote…</p>
              }
            </div>
          </motion.div>
        </AnimatePresence>
        <p className="text-[10px] font-bold tracking-widest uppercase text-[#5a5a5a] mb-4">Your Daily Practice</p>
        <div className="space-y-4">
          <ActionCard icon={<Sun size={24} />} title="Morning Intention" subtitle="Set your guiding thought for today" onPress={onOpenIntention} />
          <ActionCard icon={<Moon size={24} />} title="Evening Wind-Down" subtitle="Reflect and close your day with care" onPress={onOpenWindDown} />
        </div>
      </div>
    </motion.div>
  );
};

// ─── Quote Image Share ────────────────────────────────────────────────────────
const generateQuoteImage = (quoteText: string, author: string): Promise<Blob> => {
  const canvas = document.createElement('canvas');
  const S = 1080;
  canvas.width = S; canvas.height = S;
  const ctx = canvas.getContext('2d')!;

  const grad = ctx.createLinearGradient(0, 0, S, S);
  grad.addColorStop(0, '#f8f0e6'); grad.addColorStop(1, '#e8d4b4');
  ctx.fillStyle = grad; ctx.fillRect(0, 0, S, S);

  const circle = (x: number, y: number, r: number, a: number) => {
    ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fillStyle = `rgba(196,98,58,${a})`; ctx.fill();
  };
  circle(S, 0, 440, 0.07); circle(0, S, 380, 0.05); circle(S * 0.5, S, 200, 0.03);

  ctx.font = 'bold 42px Georgia,"Times New Roman",serif';
  ctx.fillStyle = '#c4623a'; ctx.fillText('Live a Happy Life', 80, 120);
  ctx.fillStyle = '#c4623a'; ctx.fillRect(80, 140, 100, 4);

  ctx.font = '300px Georgia,serif'; ctx.fillStyle = 'rgba(196,98,58,0.09)';
  ctx.fillText('"', 48, 520);

  const fs = quoteText.length < 100 ? 56 : quoteText.length < 160 ? 48 : 42;
  ctx.font = `italic ${fs}px Georgia,"Times New Roman",serif`;
  ctx.fillStyle = '#3d2c20';
  const maxW = 900, lh = fs * 1.44;
  const words = quoteText.split(' ');
  const lines: string[] = [];
  let line = '';
  for (const w of words) {
    const test = line + (line ? ' ' : '') + w;
    if (ctx.measureText(test).width > maxW && line) { lines.push(line); line = w; } else { line = test; }
  }
  if (line) lines.push(line);

  const blockH = lines.length * lh;
  let startY = (S - blockH) / 2 + fs / 2 + 40;
  if (startY < 220) startY = 220;
  lines.forEach((l, i) => ctx.fillText(l, 80, startY + i * lh));

  const authorY = Math.min(startY + lines.length * lh + 60, S - 160);
  ctx.font = 'bold 34px system-ui,-apple-system,sans-serif';
  ctx.fillStyle = '#c4623a'; ctx.fillText('— ' + author, 80, authorY);
  ctx.font = '26px system-ui,-apple-system,sans-serif';
  ctx.fillStyle = 'rgba(61,44,32,0.32)'; ctx.fillText('liveahappylife.app', 80, S - 60);

  return new Promise((resolve, reject) => {
    canvas.toBlob(b => b ? resolve(b) : reject(new Error('Canvas blob failed')), 'image/png');
  });
};

const shareQuote = async (quoteText: string, author: string): Promise<void> => {
  try {
    const blob = await generateQuoteImage(quoteText, author);
    const file = new File([blob], 'quote-live-a-happy-life.png', { type: 'image/png' });
    if (navigator.share && navigator.canShare?.({ files: [file] })) {
      await navigator.share({ files: [file], title: 'Live a Happy Life', text: `"${quoteText}" — ${author}` });
    } else {
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url; a.download = 'quote-live-a-happy-life.png';
      document.body.appendChild(a); a.click(); document.body.removeChild(a);
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    }
  } catch (e: any) { if (e?.name !== 'AbortError') console.error('Share failed', e); }
};

// ─── Article rotation helpers ──────────────────────────────────────────────────
const REF_WEDNESDAY = new Date(2026, 4, 6).getTime(); // May 6 2026

const getCurrentArticleIdx = (totalArticles: number) => {
  const weeksElapsed = Math.max(0, Math.floor((Date.now() - REF_WEDNESDAY) / (7 * 24 * 60 * 60 * 1000)));
  return totalArticles > 0 ? weeksElapsed % totalArticles : 0;
};

const getPrevArticleIdxs = (currentIdx: number, total: number) => {
  const result: number[] = [];
  for (let i = 1; i < total; i++) {
    result.push((currentIdx - i + total) % total);
  }
  return result;
};

// ─── Category Screen ──────────────────────────────────────────────────────────
const CategoryScreen = ({ category, userId, savedQuoteIds, onToggleSaved, onBack, isPremium }: {
  category: Category; userId: number | null; savedQuoteIds: Set<number>; onToggleSaved: (id: number) => void; onBack: () => void; isPremium: boolean;
}) => {
  const [quotes, setQuotes] = useState<{ id: number; quote_text: string; author: string }[]>([]);
  const [loading, setLoading] = useState(true);
  const [expandedArchive, setExpandedArchive] = useState<Set<number>>(new Set());

  useEffect(() => {
    api.getCategoryQuotes(category.title).then(qs => { setQuotes(qs); setLoading(false); }).catch(() => setLoading(false));
  }, [category.title]);

  const data = CATEGORY_DATA[category.title];
  const startOfYear = new Date(new Date().getFullYear(), 0, 0).getTime();
  const dayOfYear = Math.floor((Date.now() - startOfYear) / 86_400_000);
  const featuredQuote = quotes.length > 0 ? quotes[dayOfYear % quotes.length] : null;
  const challenge = data ? data.challenges[dayOfYear % data.challenges.length] : null;
  const reflectionQ = data ? data.reflectionQuestions[dayOfYear % data.reflectionQuestions.length] : null;
  const isSaved = featuredQuote ? savedQuoteIds.has(featuredQuote.id) : false;

  const articles = data?.articles ?? [];
  const currentIdx = getCurrentArticleIdx(articles.length);
  const currentArticle = articles[currentIdx];
  const prevIdxs = getPrevArticleIdxs(currentIdx, articles.length);

  const heroGradients: Record<string, string> = {
    'Emotional Wellbeing':    'from-teal-900/80 via-teal-800/50',
    'Personal Growth':        'from-indigo-900/80 via-indigo-800/50',
    'Relationships':          'from-rose-900/80 via-rose-800/50',
    'Life Transitions':       'from-amber-900/80 via-amber-800/50',
    'Mindfulness':            'from-violet-900/80 via-violet-800/50',
    'Self Love':              'from-pink-900/80 via-pink-800/50',
    'Boundaries':             'from-stone-900/80 via-stone-800/50',
    'Anxiety & Overthinking': 'from-sky-900/80 via-sky-800/50',
    'Gratitude & Joy':        'from-yellow-900/80 via-yellow-800/50',
    'Self Worth':             'from-orange-900/80 via-orange-800/50',
  };
  const heroGrad = heroGradients[category.title] ?? 'from-gray-900/80 via-gray-800/50';

  const toggleArchive = (idx: number) =>
    setExpandedArchive(prev => { const s = new Set(prev); s.has(idx) ? s.delete(idx) : s.add(idx); return s; });

  return (
    <motion.div className="fixed inset-0 z-[90] bg-bg flex flex-col max-w-md mx-auto"
      initial={{ x: '100%' }} animate={{ x: 0 }} exit={{ x: '100%' }}
      transition={{ type: 'spring', damping: 28, stiffness: 280 }}>

      {/* Sticky back header */}
      <div className="flex items-center gap-3 px-5 py-4 bg-bg/90 backdrop-blur-md border-b border-card sticky top-0 z-10">
        <button onClick={onBack} className="p-2 -ml-1 rounded-full hover:bg-card transition-colors">
          <ArrowLeft size={20} className="text-text-main" />
        </button>
        <span className="text-xl">{category.emoji}</span>
        <h2 className="text-[17px] font-bold text-text-main">{category.title}</h2>
      </div>

      <div className="flex-1 overflow-y-auto pb-20">

        {/* ── Hero image with category label ── */}
        <div className="mx-4 mt-4 rounded-[28px] overflow-hidden shadow-xl relative" style={{ height: 220 }}>
          <img
            src={data?.heroImage ?? DEFAULT_IMAGE}
            alt={category.title}
            className="absolute inset-0 w-full h-full object-cover"
            onError={e => { (e.currentTarget as HTMLImageElement).src = DEFAULT_IMAGE; }}
          />
          <div className={`absolute inset-0 bg-gradient-to-t ${heroGrad} to-transparent`} />
          <div className="absolute inset-0 p-6 flex flex-col justify-end">
            <span className="text-[30px] mb-1.5 drop-shadow">{category.emoji}</span>
            <h1 className="text-[26px] font-bold text-white leading-tight">{category.title}</h1>
          </div>
        </div>

        {/* ── Quote of the Day ── */}
        <div className="px-4 mt-5">
          <p className="text-[10px] font-bold tracking-widest uppercase text-[#5a5a5a] mb-3">✦ Quote of the Day</p>
          {loading ? (
            <div className="bg-card rounded-[24px] p-7 flex items-center justify-center shadow-sm" style={{ minHeight: 140 }}>
              <p className="text-[13px] text-[#5a5a5a]">Finding today's quote…</p>
            </div>
          ) : featuredQuote ? (
            <motion.div
              initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}
              className="bg-card rounded-[24px] shadow-sm overflow-hidden">
              <div className="w-full h-[3px] bg-accent" />
              <div className="p-7">
                <p className="text-[22px] font-playfair italic text-text-main leading-relaxed mb-5">
                  "{featuredQuote.quote_text}"
                </p>
                <div className="flex items-center justify-between">
                  <p className="text-[11px] font-bold text-[#5a5a5a] tracking-widest uppercase">— {featuredQuote.author}</p>
                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => shareQuote(featuredQuote.quote_text, featuredQuote.author)}
                      className="p-2.5 rounded-full bg-bg active:scale-90 transition-all"
                      title="Share quote">
                      <Share2 size={17} className="text-[#5a5a5a]" />
                    </button>
                    <button
                      onClick={() => onToggleSaved(featuredQuote.id)}
                      className="p-2.5 rounded-full bg-bg active:scale-90 transition-all">
                      <Heart size={17} className={cn(isSaved ? 'fill-red-400 text-red-400' : 'text-[#5a5a5a]')} />
                    </button>
                  </div>
                </div>
              </div>
            </motion.div>
          ) : (
            <div className="bg-card rounded-[24px] p-7 shadow-sm">
              <p className="text-[14px] text-[#5a5a5a] italic text-center">No quotes available yet.</p>
            </div>
          )}
        </div>

        {/* ── Reflection Article (current) ── */}
        {currentArticle && (
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }}
            className="px-4 mt-6">
            <div className="bg-card rounded-[24px] p-7 shadow-sm">
              <p className="text-[10px] font-medium tracking-widest uppercase text-accent mb-3">✦ This Week's Read</p>
              <h3 className="text-[20px] font-bold text-text-main leading-snug mb-5">{currentArticle.title}</h3>
              <div className="space-y-4">
                {currentArticle.body.map((para, i) => (
                  <p key={i} className="text-[14px] text-[#5a5a5a] leading-[1.75]">{para}</p>
                ))}
              </div>
            </div>
          </motion.div>
        )}

        {/* ── Today's Challenge ── */}
        {challenge && (
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}
            className="px-4 mt-4">
            <div className="rounded-[24px] p-6 shadow-md" style={{ backgroundColor: '#c4623a' }}>
              <p className="text-[10px] font-medium tracking-widest uppercase mb-2 text-white/80">
                ✦ Today's Challenge
              </p>
              <p className="text-[15px] font-medium text-white leading-relaxed">{challenge}</p>
            </div>
          </motion.div>
        )}

        {/* ── One Reflection Question ── */}
        {reflectionQ && (
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.25 }}
            className="px-4 mt-4">
            <div className="rounded-[24px] p-6 shadow-md" style={{ backgroundColor: '#c4623a' }}>
              <p className="text-[10px] font-medium tracking-widest uppercase mb-3 text-white/80">✦ Sit With This</p>
              <p className="text-[17px] font-medium text-white leading-relaxed">{reflectionQ}</p>
            </div>
          </motion.div>
        )}

        {/* ── Previous Reads (archive) ── */}
        {prevIdxs.length > 0 && (
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}
            className="px-4 mt-6 mb-4">
            <div className="flex items-center justify-between mb-3">
              <p className="text-[10px] font-medium tracking-widest uppercase text-[#5a5a5a]">✦ Previous Reads</p>
              {!isPremium && (
                <span className="text-[10px] font-bold text-accent bg-accent/10 rounded-full px-3 py-1">
                  Premium — full archive
                </span>
              )}
            </div>
            <div className="space-y-3">
              {(isPremium ? prevIdxs : prevIdxs.slice(0, 1)).map(idx => {
                const article = articles[idx];
                const isOpen = expandedArchive.has(idx);
                return (
                  <div key={idx} className="bg-card rounded-[24px] overflow-hidden shadow-sm">
                    <div className="flex items-center justify-between px-5 py-4">
                      <p className="text-[14px] font-semibold text-text-main leading-snug flex-1 pr-3">{article.title}</p>
                      <button
                        onClick={() => toggleArchive(idx)}
                        className="shrink-0 px-4 py-2 rounded-xl text-[12px] font-bold transition-all"
                        style={{ backgroundColor: isOpen ? '#c4623a' : '#f2e4c8', color: isOpen ? 'white' : '#a0522d' }}>
                        {isOpen ? 'Close' : 'Read'}
                      </button>
                    </div>
                    <AnimatePresence>
                      {isOpen && (
                        <motion.div
                          initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }}
                          transition={{ duration: 0.25 }} className="overflow-hidden">
                          <div className="px-5 pb-5 border-t border-bg space-y-4 pt-4">
                            {article.body.map((para, i) => (
                              <p key={i} className="text-[14px] text-[#5a5a5a] leading-[1.75]">{para}</p>
                            ))}
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                );
              })}
              {!isPremium && prevIdxs.length > 1 && (
                <div className="bg-card rounded-[24px] px-5 py-4 flex items-center gap-4 shadow-sm opacity-60">
                  <Crown size={16} className="text-accent shrink-0" />
                  <p className="text-[13px] text-[#5a5a5a]">{prevIdxs.length - 1} more article{prevIdxs.length - 1 > 1 ? 's' : ''} in the full archive — unlock with Premium.</p>
                </div>
              )}
            </div>
          </motion.div>
        )}

      </div>
    </motion.div>
  );
};

// ─── Explore Screen ───────────────────────────────────────────────────────────
const ExploreScreen = ({ onSelectCategory, preferredCategory }: { onSelectCategory: (cat: Category) => void; preferredCategory?: string }) => {
  const [query, setQuery] = useState('');
  const sorted = preferredCategory
    ? [...CATEGORIES].sort((a, b) => a.title === preferredCategory ? -1 : b.title === preferredCategory ? 1 : 0)
    : CATEGORIES;
  const filtered = query.trim()
    ? sorted.filter(c => c.title.toLowerCase().includes(query.toLowerCase()))
    : sorted;
  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="pb-28 px-6">
      <div className="mb-6">
        <h2 className="text-[24px] font-bold text-text-main">Explore</h2>
        {preferredCategory
          ? <p className="text-[14px] text-[#5a5a5a]">Your focus: <span className="text-accent font-semibold">{preferredCategory}</span></p>
          : <p className="text-[#5a5a5a] text-[14px]">Tap a category to read its quotes.</p>
        }
      </div>
      <div className="relative mb-8">
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-[#5a5a5a]" size={18} />
        <input type="text" value={query} onChange={e => setQuery(e.target.value)}
          placeholder="Search topics..." className="w-full bg-card rounded-2xl py-4 pl-12 pr-4 text-[14px] text-text-main border-none focus:ring-2 focus:ring-accent/20 outline-none placeholder:text-[#8a7b74]" />
      </div>
      {filtered.length === 0 && (
        <p className="text-center text-[14px] text-[#5a5a5a] mt-12">No topics match "{query}"</p>
      )}
      <div className="grid grid-cols-2 gap-4">
        {filtered.map(cat => {
          const isFocus = cat.title === preferredCategory;
          return (
            <button key={cat.id} onClick={() => onSelectCategory(cat)}
              className={cn(
                'rounded-[24px] h-44 overflow-hidden shadow-sm hover:scale-[1.02] active:scale-[0.97] transition-transform text-left w-full relative',
                isFocus && 'ring-2 ring-accent/60 ring-offset-2'
              )}>
              <img src={cat.image} alt={cat.title} className="absolute inset-0 w-full h-full object-cover" />
              <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />
              {isFocus && (
                <div className="absolute top-0 right-0 bg-accent text-white text-[9px] font-bold tracking-wider uppercase px-2.5 py-1.5 rounded-bl-xl rounded-tr-[24px] z-10">
                  Your Focus
                </div>
              )}
              <div className="absolute inset-0 p-4 flex flex-col justify-end">
                <h3 className="text-[14px] font-medium text-white leading-tight drop-shadow">{cat.title}</h3>
                <p className="text-[11px] text-white/60 mt-0.5">Click to explore →</p>
              </div>
            </button>
          );
        })}
      </div>
    </motion.div>
  );
};

// ─── Morning Intention Screen ─────────────────────────────────────────────────
const MorningIntentionScreen = ({ userId, initialIntention, onSave, onClose }: {
  userId: number | null; initialIntention: string | null; onSave: (text: string) => void; onClose: () => void;
}) => {
  const [text, setText] = useState(initialIntention || '');
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const today = new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' });

  const handleSave = async () => {
    if (!text.trim() || !userId) return;
    setSaving(true);
    try {
      await api.saveIntention(userId, text.trim());
      setSaved(true);
      onSave(text.trim());
      setTimeout(onClose, 1400);
    } catch { setSaving(false); }
  };

  return (
    <motion.div className="fixed inset-0 z-[90] bg-bg flex flex-col max-w-md mx-auto"
      initial={{ x: '100%' }} animate={{ x: 0 }} exit={{ x: '100%' }}
      transition={{ type: 'spring', damping: 28, stiffness: 280 }}>
      <div className="flex items-center gap-3 px-6 py-4 border-b border-card bg-bg/90 backdrop-blur-md">
        <button onClick={onClose} className="p-2 -ml-2 rounded-full hover:bg-card transition-colors"><ArrowLeft size={20} className="text-text-main" /></button>
        <div>
          <h2 className="text-[17px] font-bold text-text-main leading-none">Morning Intention</h2>
          <p className="text-[12px] text-[#5a5a5a] mt-0.5">{today}</p>
        </div>
      </div>
      <div className="flex-1 px-6 py-8 flex flex-col">
        <div className="bg-[#fff4ec] border border-accent/20 rounded-[24px] px-6 py-5 mb-6">
          <p className="text-[12px] text-accent font-semibold mb-1.5">What is a morning intention?</p>
          <p className="text-[13px] text-text-main leading-relaxed">A single guiding thought that shapes how you move through your day. Make it warm. Make it yours.</p>
        </div>
        <div className="flex justify-between items-center mb-3">
          <label className="text-[12px] font-bold tracking-widest uppercase text-[#5a5a5a]">Your intention for today</label>
          <span className={cn('text-[11px] font-medium', text.length > 180 ? 'text-accent' : 'text-[#5a5a5a]')}>{text.length}/200</span>
        </div>
        <textarea value={text} onChange={e => setText(e.target.value)} rows={5} maxLength={200}
          placeholder="e.g. Today I will be patient, present, and kind to myself…"
          className="w-full bg-card rounded-[24px] py-4 px-5 text-[15px] text-text-main border-2 border-transparent focus:border-accent/40 outline-none transition-all placeholder:text-[#8a7b74] resize-none leading-relaxed font-medium flex-1 mb-6" />
        <AnimatePresence mode="wait">
          {saved
            ? <motion.div key="saved" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}
                className="w-full bg-green-50 border border-green-200 rounded-2xl py-4 text-center">
                <p className="text-[14px] font-bold text-green-600">✓ Intention set — have a beautiful day</p>
              </motion.div>
            : <motion.button key="btn" onClick={handleSave} disabled={saving || !text.trim()}
                className="w-full bg-accent text-white py-4 rounded-2xl font-medium text-[15px] shadow-lg shadow-accent/20 active:scale-95 transition-transform disabled:opacity-50">
                {saving ? 'Saving…' : 'Set my intention ✨'}
              </motion.button>
          }
        </AnimatePresence>
      </div>
    </motion.div>
  );
};

// ─── Evening Wind-Down Screen ─────────────────────────────────────────────────
const EveningWindDownScreen = ({ userId, onClose }: { userId: number | null; onClose: () => void }) => {
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState({ howWent: '', grateful: '', release: '' });
  const [saving, setSaving] = useState(false);
  const [done, setDone] = useState(false);

  const steps = [
    { key: 'howWent' as const,  question: 'How did today go?',                    placeholder: 'Give yourself an honest and gentle answer…' },
    { key: 'grateful' as const, question: 'What are you grateful for today?',     placeholder: 'Small things count. Even just the coffee you had.' },
    { key: 'release' as const,  question: 'What do you release?',                 placeholder: 'Something that no longer serves you today…' },
  ];

  const handleNext = async () => {
    if (step < 2) { setStep(s => s + 1); return; }
    if (!userId) return;
    setSaving(true);
    try {
      await api.saveReflection(userId, answers.howWent, answers.grateful, answers.release);
      setDone(true);
      setTimeout(onClose, 2800);
    } catch { setSaving(false); }
  };

  const currentStep = steps[step];
  const currentValue = answers[currentStep.key];

  return (
    <motion.div className="fixed inset-0 z-[90] bg-bg flex flex-col max-w-md mx-auto"
      initial={{ y: '100%' }} animate={{ y: 0 }} exit={{ y: '100%' }}
      transition={{ type: 'spring', damping: 28, stiffness: 280 }}>
      <div className="flex items-center justify-between px-6 py-4 border-b border-card">
        <button onClick={onClose} className="p-2 -ml-2 rounded-full hover:bg-card transition-colors"><ArrowLeft size={20} className="text-text-main" /></button>
        <h2 className="text-[17px] font-bold text-text-main">Evening Wind-Down</h2>
        <div className="flex gap-1.5">
          {steps.map((_, i) => (
            <div key={i} className={cn('h-1.5 rounded-full transition-all', i === step ? 'w-6 bg-accent' : i < step ? 'w-4 bg-accent/40' : 'w-4 bg-gray-200')} />
          ))}
        </div>
      </div>
      <div className="flex-1 px-6 py-8 flex flex-col">
        <AnimatePresence mode="wait">
          {done
            ? <motion.div key="done" initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }}
                className="flex-1 flex flex-col items-center justify-center text-center gap-5">
                <span className="text-6xl">🌙</span>
                <h3 className="text-[22px] font-bold text-text-main">Beautiful reflection</h3>
                <p className="text-[15px] text-[#5a5a5a] leading-relaxed max-w-[260px]">You showed up for yourself today. Rest easy tonight.</p>
              </motion.div>
            : <motion.div key={step} initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -30 }}
                className="flex-1 flex flex-col">
                <p className="text-[11px] font-bold tracking-widest uppercase text-accent mb-3">Question {step + 1} of 3</p>
                <h2 className="text-[24px] font-bold text-text-main leading-tight mb-8">{currentStep.question}</h2>
                <textarea value={currentValue}
                  onChange={e => setAnswers(a => ({ ...a, [currentStep.key]: e.target.value }))}
                  rows={6} placeholder={currentStep.placeholder}
                  className="w-full bg-card rounded-[24px] py-4 px-5 text-[15px] text-text-main border-2 border-transparent focus:border-accent/40 outline-none transition-all placeholder:text-[#8a7b74] resize-none leading-relaxed font-medium mb-auto" />
                <button onClick={handleNext} disabled={saving}
                  className="w-full bg-accent text-white py-4 rounded-2xl font-medium text-[15px] shadow-lg shadow-accent/20 active:scale-95 transition-transform mt-6 disabled:opacity-70">
                  {step < 2 ? 'Continue →' : saving ? 'Saving…' : 'Complete my wind-down ✨'}
                </button>
              </motion.div>
          }
        </AnimatePresence>
      </div>
    </motion.div>
  );
};

// ─── Weekly Report Screen ─────────────────────────────────────────────────────
const WeeklyReportScreen = ({ userId, onClose }: { userId: number | null; onClose: () => void }) => {
  const [data, setData] = useState<api.WeeklyReport | null>(null);
  const [streak, setStreak] = useState(0);

  useEffect(() => {
    if (!userId) return;
    Promise.all([api.getWeeklyReport(userId), api.getStreak(userId)])
      .then(([report, s]) => { setData(report); setStreak(s.streak); })
      .catch(() => {});
  }, [userId]);

  const moodCounts = data ? MOODS.map((_, i) => data.moods.filter(m => m.mood_index === i).length) : MOODS.map(() => 0);
  const mostUsedIndex = moodCounts.indexOf(Math.max(...moodCounts));
  const checkins = data?.moods.length ?? 0;
  const weekStart = data ? new Date(data.weekStart + 'T12:00:00').toLocaleDateString('en-US', { month: 'short', day: 'numeric' }) : '';
  const encouragement =
    checkins === 7 ? "A perfect week of showing up. You're building something beautiful."
    : checkins >= 5 ? "You showed up for most of the week. Small steps lead to lasting change."
    : checkins >= 3 ? "Every check-in is a choice to invest in yourself. Keep going."
    : "This week was quiet — and that's okay. Each new day is a fresh start.";

  const gridMoods = data ? ['Mon','Tue','Wed','Thu','Fri','Sat','Sun'].map((day, i) => {
    const d = new Date(data.weekStart + 'T12:00:00');
    d.setDate(d.getDate() + i);
    const dateStr = d.toISOString().split('T')[0];
    const found = data.moods.find(m => m.date.startsWith(dateStr));
    return { day, mood: found ? MOODS[found.mood_index] : null };
  }) : [];

  return (
    <motion.div className="fixed inset-0 z-[90] bg-bg flex flex-col max-w-md mx-auto"
      initial={{ y: '100%' }} animate={{ y: 0 }} exit={{ y: '100%' }}
      transition={{ type: 'spring', damping: 28, stiffness: 280 }}>
      <div className="flex items-center justify-between px-6 py-4 border-b border-card">
        <button onClick={onClose} className="p-2 -ml-2 rounded-full hover:bg-card transition-colors"><ArrowLeft size={20} className="text-text-main" /></button>
        <div className="text-center">
          <h2 className="text-[17px] font-bold text-text-main">Weekly Report</h2>
          {weekStart && <p className="text-[11px] text-[#5a5a5a]">Week of {weekStart}</p>}
        </div>
        <div className="w-10" />
      </div>
      <div className="flex-1 overflow-y-auto px-6 py-6 pb-10 space-y-4">
        <div className="bg-card rounded-[24px] p-6 shadow-sm">
          <p className="text-[10px] font-bold tracking-widest uppercase text-[#5a5a5a] mb-4">This Week's Moods</p>
          {gridMoods.length > 0
            ? <div className="flex justify-between items-end gap-1">
                {gridMoods.map((entry, i) => (
                  <div key={i} className="flex flex-col items-center gap-1.5 flex-1">
                    <span className={cn('text-xl', !entry.mood && 'opacity-20')}>{entry.mood ? entry.mood.emoji : '○'}</span>
                    <span className="text-[9px] text-[#5a5a5a]">{entry.day}</span>
                  </div>
                ))}
              </div>
            : <p className="text-[13px] text-[#5a5a5a] text-center py-4">No check-ins yet this week.</p>
          }
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div className="bg-card rounded-[24px] p-5 shadow-sm text-center">
            <p className="text-[32px] font-bold text-accent mb-1">{checkins}</p>
            <p className="text-[11px] text-[#5a5a5a]">days checked in</p>
          </div>
          <div className="bg-card rounded-[24px] p-5 shadow-sm text-center">
            <p className="text-[28px] font-bold text-text-main mb-1">🔥 {streak}</p>
            <p className="text-[11px] text-[#5a5a5a]">day streak</p>
          </div>
        </div>
        {checkins > 0 && (
          <div className="bg-card rounded-[24px] p-6 shadow-sm">
            <p className="text-[10px] font-bold tracking-widest uppercase text-[#5a5a5a] mb-3">Most felt this week</p>
            <div className="flex items-center gap-4">
              <span className="text-4xl">{MOODS[mostUsedIndex].emoji}</span>
              <div>
                <p className="text-[18px] font-bold text-text-main">{MOODS[mostUsedIndex].label}</p>
                <p className="text-[12px] text-[#5a5a5a]">{moodCounts[mostUsedIndex]} day{moodCounts[mostUsedIndex] !== 1 ? 's' : ''} this week</p>
              </div>
            </div>
          </div>
        )}
        <div className="bg-accent/10 border border-accent/20 rounded-[24px] p-6">
          <p className="text-[10px] font-bold tracking-widest uppercase text-accent mb-3">A note for you</p>
          <p className="text-[15px] text-text-main leading-relaxed font-medium italic">"{encouragement}"</p>
        </div>
      </div>
    </motion.div>
  );
};

// ─── Reflect Screen ───────────────────────────────────────────────────────────
const ReflectScreen = ({ todayMood, onOpenIntention, onOpenWindDown, onOpenWeeklyReport, userId }: {
  todayMood: number | null; onOpenIntention: () => void; onOpenWindDown: () => void;
  onOpenWeeklyReport: () => void; userId: number | null;
}) => {
  const [selected, setSelected] = useState<number | null>(null);
  const [apiMoods, setApiMoods] = useState<{ mood_index: number; date: string }[]>([]);
  useEffect(() => {
    if (!userId) return;
    api.getWeekMoods(userId).then(setApiMoods).catch(() => {});
  }, [userId, todayMood]);
  const weekGrid = buildWeekGrid(apiMoods, todayMood);
  const logged = weekGrid.filter(d => d.mood).length;
  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="pb-28 px-6">
      <div className="mb-8">
        <h2 className="text-[24px] font-bold text-text-main">Reflect</h2>
        <p className="text-[#5a5a5a] text-[14px]">Quiet your mind and look inward.</p>
      </div>
      <div className="bg-card rounded-[24px] p-6 mb-4 shadow-sm">
        <div className="flex justify-between items-center mb-5">
          <p className="text-[10px] font-bold tracking-widest uppercase text-[#5a5a5a]">This Week's Mood</p>
          <span className="text-[11px] font-semibold text-accent">{logged}/7 days logged</span>
        </div>
        <div className="flex justify-between items-end gap-1">
          {weekGrid.map((entry, i) => (
            <button key={i} onClick={() => setSelected(selected === i ? null : i)}
              className={cn('flex flex-col items-center gap-1.5 flex-1 py-3 rounded-2xl transition-all duration-200',
                selected === i ? 'bg-accent/15 scale-105' : 'hover:bg-bg', entry.isToday && 'ring-1 ring-accent/40')}>
              <span className={cn('text-xl', !entry.mood && 'opacity-20')}>{entry.mood ? entry.mood.emoji : '○'}</span>
              <span className={cn('text-[10px] font-semibold', entry.isToday ? 'text-accent' : selected === i ? 'text-accent' : 'text-[#5a5a5a]')}>
                {entry.isToday ? 'Today' : entry.day}
              </span>
            </button>
          ))}
        </div>
      </div>
      <AnimatePresence>
        {selected !== null && (
          <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} className="overflow-hidden mb-6">
            <div className="bg-bg border border-card rounded-2xl px-5 py-4 flex items-center gap-4">
              <span className="text-3xl">{weekGrid[selected].mood?.emoji ?? '—'}</span>
              <div>
                <p className="text-[13px] font-semibold text-text-main">{weekGrid[selected].isToday ? 'Today' : weekGrid[selected].day} — {weekGrid[selected].mood?.label ?? 'No check-in'}</p>
                <p className="text-[12px] text-[#5a5a5a] mt-0.5">{weekGrid[selected].mood ? (weekGrid[selected].isToday ? 'You logged your mood today.' : 'Mood logged this day.') : (weekGrid[selected].isToday ? 'Go to Home to log today.' : 'No mood recorded.')}</p>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
      <p className="text-[10px] font-bold tracking-widest uppercase text-[#5a5a5a] mb-4">Your Reflection Practice</p>
      <div className="space-y-4">
        <ActionCard icon={<Sun size={24} />} title="Morning Intention" subtitle="Daily affirmation + your guiding intention" onPress={onOpenIntention} />
        <ActionCard icon={<Moon size={24} />} title="Evening Wind-Down" subtitle="A gentle 3-step guided reflection" onPress={onOpenWindDown} />
        <ActionCard icon={<BarChart2 size={24} />} title="Weekly Check-In Report" subtitle="Your emotional patterns this week" onPress={onOpenWeeklyReport} />
      </div>
    </motion.div>
  );
};

// ─── Grow Screen ──────────────────────────────────────────────────────────────
const GrowScreen = ({ onPremium, userId, isPremium }: { onPremium: (f: string) => void; userId: number | null; isPremium: boolean }) => {
  const [streak, setStreak] = useState(0);
  const [weekCount, setWeekCount] = useState(0);
  const [shareMsg, setShareMsg] = useState('');
  const [comingSoon, setComingSoon] = useState<string | null>(null);

  useEffect(() => {
    if (!userId) return;
    api.getStreak(userId).then(({ streak }) => setStreak(streak)).catch(() => {});
    api.getWeekMoods(userId).then(m => setWeekCount(m.length)).catch(() => {});
  }, [userId]);

  const milestones = [
    { icon: '🌱', label: '3 Days',   target: 3 },
    { icon: '⭐', label: '7 Days',   target: 7 },
    { icon: '🔥', label: '14 Days',  target: 14 },
    { icon: '💎', label: '30 Days',  target: 30 },
    { icon: '👑', label: '100 Days', target: 100 },
  ];

  const handleShare = () => {
    const canvas = document.createElement('canvas');
    canvas.width = 800; canvas.height = 800;
    const ctx = canvas.getContext('2d')!;
    ctx.fillStyle = '#faf3ec';
    ctx.fillRect(0, 0, 800, 800);
    const grd = ctx.createRadialGradient(400, 260, 0, 400, 260, 380);
    grd.addColorStop(0, 'rgba(196,98,58,0.1)');
    grd.addColorStop(1, 'rgba(196,98,58,0)');
    ctx.fillStyle = grd;
    ctx.fillRect(0, 0, 800, 800);
    ctx.fillStyle = '#c4623a';
    ctx.beginPath();
    ctx.arc(400, 300, 125, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'white';
    ctx.font = "bold 78px -apple-system, 'Segoe UI', sans-serif";
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(String(streak), 400, 288);
    ctx.font = "bold 19px -apple-system, 'Segoe UI', sans-serif";
    ctx.fillText('DAYS', 400, 350);
    ctx.fillStyle = '#3d3027';
    ctx.font = "bold 34px -apple-system, 'Segoe UI', sans-serif";
    ctx.fillText('Live a Happy Life', 400, 490);
    ctx.fillStyle = '#c4623a';
    ctx.font = "bold 22px -apple-system, 'Segoe UI', sans-serif";
    ctx.fillText(`${streak}-day wellness streak 🌸`, 400, 545);
    ctx.fillStyle = '#aaa';
    ctx.font = "18px -apple-system, 'Segoe UI', sans-serif";
    ctx.fillText('Showing up for myself, one day at a time.', 400, 598);
    ctx.fillStyle = '#c4623a';
    ctx.fillRect(80, 680, 640, 4);
    canvas.toBlob(async (blob) => {
      if (!blob) return;
      try {
        if (navigator.share) {
          const file = new File([blob], `lahl-streak-${streak}.png`, { type: 'image/png' });
          await navigator.share({ title: `My ${streak}-day streak! 🔥`, files: [file] });
          return;
        }
      } catch {}
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url; a.download = `lahl-streak-${streak}-days.png`;
      document.body.appendChild(a); a.click(); document.body.removeChild(a);
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      setShareMsg('Image downloaded!');
      setTimeout(() => setShareMsg(''), 2000);
    });
  };

  const circumference = 2 * Math.PI * 44;
  const dashOffset = circumference * (1 - Math.min(streak / 30, 1));

  return (
    <>
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="pb-28 px-6 flex flex-col items-center">
      <div className="w-full mb-10">
        <h2 className="text-[24px] font-bold text-text-main">Grow</h2>
        <p className="text-[#5a5a5a] text-[14px]">Every day you show up counts.</p>
      </div>
      <div className="relative w-56 h-56 flex items-center justify-center mb-4">
        <svg className="w-full h-full rotate-[-90deg]" viewBox="0 0 100 100">
          <circle cx="50" cy="50" r="44" fill="none" stroke="#f2e4c8" strokeWidth="8" />
          <circle cx="50" cy="50" r="44" fill="none" stroke="#c4623a" strokeWidth="8"
            strokeDasharray={circumference} strokeDashoffset={dashOffset} strokeLinecap="round" className="transition-all duration-1000" />
        </svg>
        <div className="absolute inset-0 flex items-center justify-center flex-col">
          <p className="text-[32px] font-bold text-text-main leading-none">{streak}</p>
          <p className="text-[10px] font-bold text-[#5a5a5a] uppercase tracking-widest mt-1">DAY STREAK</p>
        </div>
      </div>
      <button onClick={handleShare}
        className="flex items-center gap-2 bg-card px-6 py-3 rounded-2xl shadow-sm text-[14px] font-semibold text-text-main active:scale-95 transition-transform mb-2">
        <Share2 size={16} className="text-accent" />
        Share your streak
      </button>
      {shareMsg && <p className="text-[12px] text-accent font-medium mb-2">{shareMsg}</p>}
      <div className="w-full mb-8 mt-6">
        <p className="text-[18px] font-semibold text-text-main mb-5 px-1">Milestones</p>
        <div className="flex justify-between gap-2">
          {milestones.map((badge, i) => {
            const earned = streak >= badge.target;
            return (
              <div key={i} className="flex flex-col items-center gap-2.5">
                <div className={cn(
                  'w-[58px] h-[58px] rounded-full flex items-center justify-center text-[22px] transition-all duration-500',
                  earned
                    ? 'bg-[#c4623a] shadow-[0_6px_18px_rgba(196,98,58,0.38)]'
                    : 'bg-[#f2e4c8] border border-[#ddc99a] opacity-55'
                )}>
                  {badge.icon}
                </div>
                <span className={cn('text-[10px] font-bold text-center leading-tight w-14',
                  earned ? 'text-[#c4623a]' : 'text-[#5a5a5a]'
                )}>{badge.label}</span>
              </div>
            );
          })}
        </div>
      </div>
      <div className="w-full bg-card rounded-[24px] px-5 pt-4 pb-5 shadow-sm mb-6">
        <p className="text-[16px] font-semibold text-text-main mb-2">This Week</p>
        <div className="flex items-end gap-3 px-1 mb-3" style={{ height: 72 }}>
          {['Mon','Tue','Wed','Thu','Fri','Sat','Sun'].map((d, i) => (
            <div key={i} className="flex-1 flex flex-col items-center gap-1">
              <div className={cn('w-full rounded-t-lg transition-all duration-700', i < weekCount ? 'bg-accent' : 'bg-bg')} style={{ height: i < weekCount ? '100%' : '20%' }} />
              <span className="text-[9px] text-[#5a5a5a]">{d[0]}</span>
            </div>
          ))}
        </div>
        <p className="text-[13px] text-[#5a5a5a] leading-relaxed">
          {weekCount === 0 ? 'No check-ins yet this week. Today is a great day to start. 🌱' : weekCount === 7 ? 'Perfect week — you showed up every single day. 🌟' : `${weekCount} of 7 days checked in this week. Keep going! 🌱`}
        </p>
      </div>
      {isPremium ? (
        <>
          <div className="w-full flex items-center gap-2 mb-4">
            <Crown size={13} className="text-[#d4af37] fill-[#d4af37]" />
            <p className="text-[10px] font-bold tracking-widest uppercase text-[#d4af37]">Premium Features</p>
          </div>
          <div className="w-full space-y-4">
            <ActionCard icon={<Calendar size={24} />} title="Monthly Growth Wrap" subtitle="Your full month in review" onPress={() => setComingSoon('Monthly Growth Wrap')} />
            <ActionCard icon={<ImageIcon size={24} />} title="Vision Board Builder" subtitle="Visualise the life you're creating" onPress={() => setComingSoon('Vision Board Builder')} />
          </div>
        </>
      ) : (
        <>
          <p className="w-full text-[10px] font-bold tracking-widest uppercase text-[#5a5a5a] mb-4">Unlock More Growth</p>
          <div className="w-full space-y-4">
            <PremiumCard icon={<Calendar size={24} />} title="Monthly Growth Wrap" subtitle="Your full month in review" onPress={() => onPremium('Monthly Growth Wrap')} />
            <PremiumCard icon={<ImageIcon size={24} />} title="Vision Board Builder" subtitle="Visualise the life you're creating" onPress={() => onPremium('Vision Board Builder')} />
          </div>
        </>
      )}
    </motion.div>

    <AnimatePresence>
      {comingSoon && (
        <motion.div className="fixed inset-0 z-[110] flex items-end justify-center"
          initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
          <div className="absolute inset-0 bg-black/40" onClick={() => setComingSoon(null)} />
          <motion.div className="relative w-full max-w-md bg-bg rounded-t-[32px] px-6 pt-5 pb-12 shadow-2xl"
            initial={{ y: '100%' }} animate={{ y: 0 }} exit={{ y: '100%' }}
            transition={{ type: 'spring', damping: 28, stiffness: 300 }}>
            <div className="w-10 h-1 bg-gray-200 rounded-full mx-auto mb-5" />
            <button onClick={() => setComingSoon(null)} className="absolute top-5 right-6 text-gray-300 hover:text-[#5a5a5a]"><X size={20} /></button>
            <div className="flex items-center gap-3 mb-5">
              <div className="w-10 h-10 bg-accent/10 rounded-2xl flex items-center justify-center">
                {comingSoon === 'Vision Board Builder' ? <ImageIcon size={18} className="text-accent" /> : <Calendar size={18} className="text-accent" />}
              </div>
              <div>
                <h2 className="text-[18px] font-bold text-text-main leading-none">{comingSoon}</h2>
                <p className="text-[12px] text-accent font-semibold mt-0.5">Coming soon</p>
              </div>
            </div>
            <p className="text-[14px] text-[#5a5a5a] leading-relaxed mb-6">
              {comingSoon === 'Monthly Growth Wrap'
                ? "We're putting the finishing touches on your monthly story — a beautiful, private summary of every mood, intention, and reflection you've logged. It'll be ready soon."
                : "Your Vision Board is on its way. A space to collect images, words, and intentions that represent the life you're building. Stay tuned."}
            </p>
            <button onClick={() => setComingSoon(null)}
              className="w-full bg-accent text-white py-4 rounded-2xl font-medium text-[15px] shadow-lg shadow-accent/20 active:scale-95 transition-transform">
              Got it
            </button>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
    </>
  );
};

// ─── Notifications Sheet ──────────────────────────────────────────────────────
const NotificationsSheet = ({ userId, onClose }: { userId: number | null; onClose: () => void }) => {
  const [time, setTime] = useState(() => localStorage.getItem('lahl_notif_time') || '08:00');
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const notifSupported = typeof Notification !== 'undefined';
  const notifBlocked = notifSupported && Notification.permission === 'denied';

  const handleSave = async () => {
    if (!userId) return;
    setSaving(true);
    try {
      if (notifSupported && Notification.permission === 'default') {
        await Notification.requestPermission();
      }
      await api.updateUser(userId, { notification_time: time });
      localStorage.setItem('lahl_notif_time', time);
      setSaved(true);
      setTimeout(onClose, 1300);
    } catch { setSaving(false); }
  };

  return (
    <motion.div className="fixed inset-0 z-[110] flex items-end justify-center"
      initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
      <div className="absolute inset-0 bg-black/40" onClick={onClose} />
      <motion.div className="relative w-full max-w-md bg-bg rounded-t-[32px] px-6 pt-5 pb-12 shadow-2xl"
        initial={{ y: '100%' }} animate={{ y: 0 }} exit={{ y: '100%' }}
        transition={{ type: 'spring', damping: 28, stiffness: 300 }}>
        <div className="w-10 h-1 bg-gray-200 rounded-full mx-auto mb-5" />
        <button onClick={onClose} className="absolute top-5 right-6 text-gray-300 hover:text-[#5a5a5a]"><X size={20} /></button>
        <div className="flex items-center gap-3 mb-5">
          <div className="w-10 h-10 bg-accent/10 rounded-2xl flex items-center justify-center">
            <Bell size={18} className="text-accent" />
          </div>
          <div>
            <h2 className="text-[18px] font-bold text-text-main leading-none">Notifications</h2>
            <p className="text-[12px] text-[#5a5a5a] mt-0.5">Your daily inspiration time</p>
          </div>
        </div>
        <p className="text-[10px] font-bold tracking-widest uppercase text-[#5a5a5a] mb-3">Quick select</p>
        <div className="flex flex-wrap gap-2 mb-5">
          {NOTIFICATION_TIMES.map(t => (
            <button key={t.value} onClick={() => setTime(t.value)}
              className={cn('px-5 py-2.5 rounded-2xl text-[13px] font-semibold transition-all',
                time === t.value ? 'bg-accent text-white shadow-md shadow-accent/20' : 'bg-card text-[#5a5a5a]')}>
              {t.label}
            </button>
          ))}
        </div>
        <p className="text-[10px] font-bold tracking-widest uppercase text-[#5a5a5a] mb-3">Custom time</p>
        <input type="time" value={time} onChange={e => setTime(e.target.value)}
          className="w-full bg-card rounded-2xl py-4 px-5 text-[15px] text-text-main border-2 border-transparent focus:border-accent/40 outline-none transition-all mb-4 font-medium" />
        {notifBlocked && (
          <p className="text-[12px] text-amber-600 bg-amber-50 border border-amber-200 rounded-2xl px-4 py-3 mb-4 leading-relaxed">
            Notifications are blocked in your browser settings. To enable them, update your browser's notification permission for this site.
          </p>
        )}
        {!notifSupported && (
          <p className="text-[12px] text-[#5a5a5a] bg-card rounded-2xl px-4 py-3 mb-4 leading-relaxed">
            Your browser doesn't support push notifications. Your time preference will still be saved.
          </p>
        )}
        <AnimatePresence mode="wait">
          {saved
            ? <motion.div key="saved" initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }}
                className="w-full bg-green-50 border border-green-200 rounded-2xl py-4 text-center">
                <p className="text-[14px] font-bold text-green-600">✓ Notification time saved</p>
              </motion.div>
            : <motion.button key="btn" onClick={handleSave} disabled={saving || notifBlocked}
                className="w-full bg-accent text-white py-4 rounded-2xl font-medium text-[15px] shadow-lg shadow-accent/20 active:scale-95 transition-transform disabled:opacity-70">
                {saving ? 'Saving…' : 'Save notification time'}
              </motion.button>
          }
        </AnimatePresence>
      </motion.div>
    </motion.div>
  );
};

// ─── Privacy Sheet ────────────────────────────────────────────────────────────
const PrivacySheet = ({ onClose }: { onClose: () => void }) => (
  <motion.div className="fixed inset-0 z-[110] bg-bg flex flex-col max-w-md mx-auto"
    initial={{ x: '100%' }} animate={{ x: 0 }} exit={{ x: '100%' }}
    transition={{ type: 'spring', damping: 28, stiffness: 280 }}>
    <div className="flex items-center gap-3 px-6 py-4 border-b border-card bg-bg/90 backdrop-blur-md">
      <button onClick={onClose} className="p-2 -ml-2 rounded-full hover:bg-card transition-colors">
        <ArrowLeft size={20} className="text-text-main" />
      </button>
      <h2 className="text-[17px] font-bold text-text-main">Privacy Policy</h2>
    </div>
    <div className="flex-1 overflow-y-auto px-6 py-6 pb-10 space-y-6">
      {[
        { title: 'What we collect', text: 'We collect your name, email address, and the wellness data you choose to share — mood check-ins, intentions, and reflections. We never sell your personal data.' },
        { title: 'How we use it', text: 'Your data is used solely to personalise your experience within Live a Happy Life. We use it to generate your streaks, reports, and personalised quote recommendations.' },
        { title: 'Data storage', text: 'Your data is stored securely on encrypted servers. We retain your data for as long as your account is active. You may request deletion at any time by contacting us.' },
        { title: 'Third parties', text: 'We use Stripe for secure payment processing. Stripe does not have access to your wellness data. We do not share your information with any other third parties.' },
        { title: 'Your rights', text: 'You have the right to access, correct, or delete your personal data. You can request account deletion by emailing us and we will remove everything within 7 days.' },
        { title: 'Contact us', text: 'For any privacy-related questions, please reach out to info@liveahappylife.org. We aim to respond within 48 hours.' },
      ].map((section, i) => (
        <div key={i}>
          <h3 className="text-[15px] font-bold text-text-main mb-2">{section.title}</h3>
          <p className="text-[14px] text-[#5a5a5a] leading-relaxed">{section.text}</p>
        </div>
      ))}
      <p className="text-[11px] text-gray-300 text-center pt-4">Last updated: May 2026</p>
    </div>
  </motion.div>
);

// ─── Help Center Sheet ────────────────────────────────────────────────────────
const HELP_FAQS = [
  { q: 'How does the daily quote work?', a: 'Each day, we surface a fresh quote tailored to the mood you check in with. Your preferred focus category also influences which quotes appear in your For You strip on the home screen.' },
  { q: 'How do I change my notification time?', a: "Head to Profile → Notifications. You can choose a quick preset or enter a custom time. We'll send your daily inspiration at that time each day." },
  { q: 'How do I save a quote I love?', a: 'Tap the heart icon on any quote card in the Explore screen. Your saved quotes will appear in your Profile page so you can revisit them any time.' },
  { q: 'What is a Morning Intention?', a: 'A morning intention is a single guiding thought for your day — something personal, warm, and grounding. Set one each morning from the Home or Reflect screen.' },
  { q: 'How does the mood check-in work?', a: "Tap any emoji on the Home screen to log how you're feeling. Your check-ins build your streak and shape your Weekly Report. One mood per day." },
  { q: 'Can I delete my account?', a: 'Yes. To request account deletion, email us at info@liveahappylife.org and we will remove all your data within 7 days.' },
];

const HelpCenterSheet = ({ onClose }: { onClose: () => void }) => {
  const [openIdx, setOpenIdx] = useState<number | null>(null);
  return (
    <motion.div className="fixed inset-0 z-[110] bg-bg flex flex-col max-w-md mx-auto"
      initial={{ x: '100%' }} animate={{ x: 0 }} exit={{ x: '100%' }}
      transition={{ type: 'spring', damping: 28, stiffness: 280 }}>
      <div className="flex items-center gap-3 px-6 py-4 border-b border-card bg-bg/90 backdrop-blur-md">
        <button onClick={onClose} className="p-2 -ml-2 rounded-full hover:bg-card transition-colors">
          <ArrowLeft size={20} className="text-text-main" />
        </button>
        <div>
          <h2 className="text-[17px] font-bold text-text-main leading-none">Help Center</h2>
          <p className="text-[12px] text-[#5a5a5a] mt-0.5">Frequently asked questions</p>
        </div>
      </div>
      <div className="flex-1 overflow-y-auto px-6 py-6 pb-10">
        <div className="space-y-3">
          {HELP_FAQS.map((faq, i) => (
            <div key={i} className="bg-card rounded-[24px] overflow-hidden shadow-sm">
              <button onClick={() => setOpenIdx(openIdx === i ? null : i)}
                className="w-full flex items-center justify-between px-5 py-4 text-left">
                <p className="text-[14px] font-semibold text-text-main flex-1 pr-3 leading-snug">{faq.q}</p>
                <motion.div animate={{ rotate: openIdx === i ? 90 : 0 }} transition={{ duration: 0.2 }}>
                  <ChevronRight size={18} className="text-gray-300 shrink-0" />
                </motion.div>
              </button>
              <AnimatePresence>
                {openIdx === i && (
                  <motion.div key="answer" initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }} className="overflow-hidden">
                    <div className="px-5 pb-5">
                      <div className="w-full h-px bg-gray-100 mb-4" />
                      <p className="text-[13px] text-[#5a5a5a] leading-relaxed">{faq.a}</p>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          ))}
        </div>
        <div className="mt-8 bg-accent/10 border border-accent/15 rounded-[24px] p-5 text-center">
          <p className="text-[14px] font-semibold text-text-main mb-1">Still need help?</p>
          <p className="text-[13px] text-[#5a5a5a] leading-relaxed">Reach out at<br /><a href="mailto:info@liveahappylife.org" className="text-accent font-semibold">info@liveahappylife.org</a></p>
        </div>
      </div>
    </motion.div>
  );
};

// ─── Journal Screen ───────────────────────────────────────────────────────────

type JournalEntry =
  | { kind: 'mood';       id: number; mood_index: number; date: string; logged_at: string }
  | { kind: 'intention';  id: number; intention_text: string; date: string }
  | { kind: 'reflection'; id: number; how_went: string; grateful: string; release: string; date: string }
  | { kind: 'quote';      id: number; quote_text: string; author: string; category: string; saved_at: string; date: string }
  | { kind: 'note';       id: number; note_text: string; date: string; created_at: string };

const entryDate = (e: JournalEntry) => e.kind === 'quote' ? e.saved_at.substring(0, 10) : e.date;

const fmtMonthLabel = (ym: string) => {
  const [y, m] = ym.split('-');
  return new Date(parseInt(y), parseInt(m) - 1, 1).toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
};

const fmtEntryDate = (dateStr: string) =>
  new Date(dateStr + 'T12:00:00').toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });

const buildMonthSummary = (entries: JournalEntry[]) => {
  const moods  = entries.filter(e => e.kind === 'mood') as Extract<JournalEntry, { kind: 'mood' }>[];
  const moodCounts: Record<number, number> = {};
  moods.forEach(m => { moodCounts[m.mood_index] = (moodCounts[m.mood_index] || 0) + 1; });
  let dominantMoodIdx: number | null = null;
  let maxCount = 0;
  Object.entries(moodCounts).forEach(([idx, count]) => {
    if (count > maxCount) { maxCount = count; dominantMoodIdx = parseInt(idx); }
  });
  const checkIns    = moods.length;
  const intentions  = entries.filter(e => e.kind === 'intention').length;
  const reflections = entries.filter(e => e.kind === 'reflection').length;
  const quotes      = entries.filter(e => e.kind === 'quote') as Extract<JournalEntry, { kind: 'quote' }>[];
  const favQuote    = quotes[0] ?? null;
  const label       = dominantMoodIdx !== null ? MOODS[dominantMoodIdx]?.label : null;
  let summary = 'Every entry here is an act of love toward yourself. Keep going.';
  if (checkIns === 0 && intentions === 0) {
    summary = 'A quieter month — and that is perfectly okay. Every new month is a fresh invitation.';
  } else if (label === 'Happy' && checkIns >= 12) {
    summary = `You showed up ${checkIns} times and met yourself with warmth. This month held something really beautiful.`;
  } else if (label === 'Angry' || label === 'Sad') {
    summary = `This was a harder month, and you still kept showing up. That kind of honesty with yourself takes real courage.`;
  } else if (checkIns >= 10) {
    summary = `You checked in ${checkIns} times this month. That consistency is building something meaningful, one day at a time.`;
  } else if (intentions >= 5) {
    summary = `You set ${intentions} intentions this month — that's a quiet, powerful practice of beginning each day with purpose.`;
  }
  return { dominantMoodIdx, checkIns, intentions, reflections, favQuote, summary };
};

const MonthlyChapterCard = ({ yearMonth, entries }: { yearMonth: string; entries: JournalEntry[] }) => {
  const { dominantMoodIdx, checkIns, intentions, reflections, favQuote, summary } = buildMonthSummary(entries);
  return (
    <div className="mx-4 mb-4 rounded-[24px] overflow-hidden shadow-sm border border-[#e8d9b8]" style={{ background: 'linear-gradient(135deg, #fff8ed 0%, #fdf2e0 100%)' }}>
      <div className="px-6 pt-5 pb-2">
        <div className="flex items-start justify-between mb-1">
          <h3 className="text-[22px] font-bold text-text-main">{fmtMonthLabel(yearMonth)}</h3>
          {dominantMoodIdx !== null && (
            <span className="text-3xl mt-0.5">{MOODS[dominantMoodIdx]?.emoji}</span>
          )}
        </div>
        <p className="text-[12px] text-[#5a5a5a] uppercase tracking-widest font-semibold mb-4">Monthly Chapter</p>
        <div className="flex gap-4 mb-4">
          {checkIns > 0 && (
            <div className="text-center">
              <p className="text-[20px] font-bold text-text-main">{checkIns}</p>
              <p className="text-[10px] text-[#5a5a5a] uppercase tracking-wide">Check-ins</p>
            </div>
          )}
          {intentions > 0 && (
            <div className="text-center">
              <p className="text-[20px] font-bold text-text-main">{intentions}</p>
              <p className="text-[10px] text-[#5a5a5a] uppercase tracking-wide">Intentions</p>
            </div>
          )}
          {reflections > 0 && (
            <div className="text-center">
              <p className="text-[20px] font-bold text-text-main">{reflections}</p>
              <p className="text-[10px] text-[#5a5a5a] uppercase tracking-wide">Reflections</p>
            </div>
          )}
        </div>
        <p className="text-[13px] text-[#5a5a5a] leading-relaxed italic mb-4">"{summary}"</p>
        {favQuote && (
          <div className="border-t border-[#e8d9b8] pt-4">
            <p className="text-[10px] text-[#5a5a5a] uppercase tracking-widest font-semibold mb-2">Favourite saved quote</p>
            <p className="text-[13px] italic text-text-main leading-relaxed">"{favQuote.quote_text}"</p>
            <p className="text-[11px] text-[#5a5a5a] mt-1">— {favQuote.author}</p>
          </div>
        )}
      </div>
      <div className="h-1 w-full" style={{ background: 'linear-gradient(90deg, #c1855c, #d4af37)' }} />
    </div>
  );
};

const JournalEntryCard = ({ entry, onDelete }: { entry: JournalEntry; onDelete: (id: number) => void }) => {
  const dateLabel = fmtEntryDate(entryDate(entry));

  if (entry.kind === 'mood') {
    const mood = MOODS[entry.mood_index];
    return (
      <div className="mx-4 mb-3 bg-card rounded-[24px] overflow-hidden shadow-sm flex">
        <div className="w-1 shrink-0 bg-accent" />
        <div className="flex-1 px-4 py-4 flex items-center gap-4">
          <span className="text-3xl">{mood?.emoji}</span>
          <div>
            <p className="text-[13px] font-semibold text-text-main">You felt {mood?.label}</p>
            <p className="text-[11px] text-[#5a5a5a] mt-0.5">{dateLabel}</p>
          </div>
        </div>
      </div>
    );
  }

  if (entry.kind === 'intention') {
    return (
      <div className="mx-4 mb-3 bg-card rounded-[24px] overflow-hidden shadow-sm flex">
        <div className="w-1 shrink-0" style={{ backgroundColor: '#6b8f71' }} />
        <div className="flex-1 px-4 py-4">
          <div className="flex items-center gap-2 mb-1.5">
            <Sun size={13} className="text-accent shrink-0" />
            <p className="text-[10px] font-bold tracking-widest uppercase text-[#5a5a5a]">Morning Intention</p>
          </div>
          <p className="text-[14px] text-text-main leading-relaxed font-medium">"{entry.intention_text}"</p>
          <p className="text-[11px] text-[#5a5a5a] mt-2">{dateLabel}</p>
        </div>
      </div>
    );
  }

  if (entry.kind === 'reflection') {
    return (
      <div className="mx-4 mb-3 bg-card rounded-[24px] overflow-hidden shadow-sm flex">
        <div className="w-1 shrink-0" style={{ backgroundColor: '#8b7fb8' }} />
        <div className="flex-1 px-4 py-4">
          <div className="flex items-center gap-2 mb-1.5">
            <Moon size={13} className="text-[#8b7fb8] shrink-0" />
            <p className="text-[10px] font-bold tracking-widest uppercase text-[#5a5a5a]">Evening Reflection</p>
          </div>
          {entry.how_went && <p className="text-[14px] text-text-main leading-relaxed mb-1">{entry.how_went}</p>}
          {entry.grateful && (
            <p className="text-[13px] text-[#5a5a5a] leading-snug mt-1">
              <span className="font-semibold text-[#5a5a5a]">Grateful for: </span>{entry.grateful}
            </p>
          )}
          <p className="text-[11px] text-[#5a5a5a] mt-2">{dateLabel}</p>
        </div>
      </div>
    );
  }

  if (entry.kind === 'quote') {
    return (
      <div className="mx-4 mb-3 bg-card rounded-[24px] overflow-hidden shadow-sm flex">
        <div className="w-1 shrink-0" style={{ backgroundColor: '#d4af37' }} />
        <div className="flex-1 px-4 py-4">
          <div className="flex items-center gap-2 mb-2">
            <Heart size={12} className="fill-red-300 text-red-300" />
            <p className="text-[10px] font-bold tracking-widest uppercase text-[#5a5a5a]">Saved Quote</p>
          </div>
          <p className="text-[14px] font-playfair italic text-text-main leading-relaxed">"{entry.quote_text}"</p>
          <p className="text-[11px] font-bold text-[#5a5a5a] tracking-wider uppercase mt-2">— {entry.author}</p>
          <p className="text-[11px] text-gray-300 mt-1">{dateLabel}</p>
        </div>
      </div>
    );
  }

  if (entry.kind === 'note') {
    return (
      <div className="mx-4 mb-3 bg-card rounded-[24px] overflow-hidden shadow-sm flex">
        <div className="w-1 shrink-0" style={{ backgroundColor: '#a0916a' }} />
        <div className="flex-1 px-4 py-4">
          <div className="flex items-center justify-between mb-1.5">
            <div className="flex items-center gap-2">
              <Pencil size={11} className="text-[#5a5a5a]" />
              <p className="text-[10px] font-bold tracking-widest uppercase text-[#5a5a5a]">Personal Note</p>
            </div>
            <button onClick={() => onDelete(entry.id)} className="p-1 rounded-full hover:bg-bg active:scale-90 transition-all">
              <Trash2 size={14} className="text-gray-300 hover:text-red-400 transition-colors" />
            </button>
          </div>
          <p className="text-[14px] text-text-main leading-relaxed">{entry.note_text}</p>
          <p className="text-[11px] text-[#5a5a5a] mt-2">{dateLabel}</p>
        </div>
      </div>
    );
  }

  return null;
};

const AddNoteSheet = ({ userId, onClose, onSaved }: { userId: number | null; onClose: () => void; onSaved: (note: api.JournalNote) => void }) => {
  const [text, setText] = useState('');
  const [saving, setSaving] = useState(false);
  const today = new Date().toISOString().split('T')[0];

  const handleSave = async () => {
    if (!userId || !text.trim()) return;
    setSaving(true);
    try {
      const note = await api.addJournalNote(userId, text.trim(), today);
      onSaved(note);
      onClose();
    } catch { setSaving(false); }
  };

  return (
    <motion.div className="fixed inset-0 z-[110] flex items-end justify-center"
      initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
      <div className="absolute inset-0 bg-black/40" onClick={onClose} />
      <motion.div className="relative w-full max-w-md bg-bg rounded-t-[32px] px-6 pt-5 pb-10 shadow-2xl"
        initial={{ y: '100%' }} animate={{ y: 0 }} exit={{ y: '100%' }}
        transition={{ type: 'spring', damping: 28, stiffness: 300 }}>
        <div className="w-10 h-1 bg-gray-200 rounded-full mx-auto mb-5" />
        <button onClick={onClose} className="absolute top-5 right-6 text-gray-300 hover:text-[#5a5a5a]"><X size={20} /></button>
        <div className="flex items-center gap-3 mb-5">
          <div className="w-10 h-10 bg-accent/10 rounded-2xl flex items-center justify-center">
            <Pencil size={17} className="text-accent" />
          </div>
          <div>
            <h2 className="text-[17px] font-bold text-text-main leading-none">Add a Note</h2>
            <p className="text-[12px] text-[#5a5a5a] mt-0.5">{fmtEntryDate(today)}</p>
          </div>
        </div>
        <textarea
          value={text}
          onChange={e => setText(e.target.value)}
          placeholder="How are you feeling today? What's on your heart?"
          rows={5}
          className="w-full bg-card rounded-2xl py-4 px-5 text-[14px] text-text-main border-2 border-transparent focus:border-accent/40 outline-none transition-all resize-none placeholder:text-[#5a5a5a] leading-relaxed mb-5"
          autoFocus
        />
        <button onClick={handleSave} disabled={!text.trim() || saving}
          className="w-full bg-accent text-white py-4 rounded-2xl font-medium text-[15px] shadow-lg shadow-accent/20 active:scale-95 transition-transform disabled:opacity-50">
          {saving ? 'Saving…' : 'Save to Journal'}
        </button>
      </motion.div>
    </motion.div>
  );
};

const TYPE_FILTERS = [
  { id: 'all',        label: 'All' },
  { id: 'mood',       label: 'Moods' },
  { id: 'quote',      label: 'Quotes' },
  { id: 'intention',  label: 'Intentions' },
  { id: 'reflection', label: 'Reflections' },
  { id: 'note',       label: 'Notes' },
];

const JournalScreen = ({ userId, isPremium, onUpgrade }: {
  userId: number | null; isPremium: boolean; onUpgrade: () => void;
}) => {
  const [journalData, setJournalData] = useState<api.JournalData | null>(null);
  const [loading, setLoading]         = useState(true);
  const [filterType, setFilterType]   = useState('all');
  const [filterMonth, setFilterMonth] = useState('all');
  const [showNoteSheet, setShowNoteSheet] = useState(false);

  const loadData = () => {
    if (!userId) return;
    setLoading(true);
    api.getJournal(userId).then(d => { setJournalData(d); setLoading(false); }).catch(() => setLoading(false));
  };

  useEffect(() => { if (isPremium) loadData(); else setLoading(false); }, [userId, isPremium]);

  const handleNoteAdded = (note: api.JournalNote) => {
    setJournalData(prev => prev ? { ...prev, notes: [note, ...prev.notes] } : prev);
  };

  const handleDeleteNote = async (id: number) => {
    await api.deleteJournalNote(id).catch(() => {});
    setJournalData(prev => prev ? { ...prev, notes: prev.notes.filter(n => n.id !== id) } : prev);
  };

  if (!isPremium) {
    return (
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
        className="pb-28 px-6 flex flex-col items-center min-h-[70vh] pt-8">
        <div className="w-20 h-20 bg-[#fff8ed] rounded-full flex items-center justify-center mb-5 shadow-sm border border-[#e8d9b8]">
          <BookOpen size={32} className="text-[#d4af37]" />
        </div>
        <p className="text-[10px] font-bold tracking-widest uppercase text-accent mb-2">Premium Feature</p>
        <h2 className="text-[24px] font-bold text-text-main text-center mb-3 leading-tight">Your Personal<br />Growth Journal</h2>
        <p className="text-[14px] text-[#5a5a5a] text-center leading-relaxed max-w-[280px] mb-8">
          A private, beautiful record of every mood, intention, reflection and quote — automatically woven into your story, month by month.
        </p>
        <div className="w-full space-y-3 mb-8">
          {[
            { icon: '📅', text: 'Automatic timeline of every check-in and reflection' },
            { icon: '📖', text: 'Monthly chapters with mood summaries and highlights' },
            { icon: '✍️', text: 'Add personal notes for any day' },
            { icon: '🔍', text: 'Filter and search your memories by mood or type' },
          ].map((f, i) => (
            <div key={i} className="flex items-center gap-4 bg-card rounded-[24px] px-5 py-4 shadow-sm">
              <span className="text-xl">{f.icon}</span>
              <p className="text-[13px] text-text-main font-medium">{f.text}</p>
            </div>
          ))}
        </div>
        <button onClick={onUpgrade}
          className="w-full bg-accent text-white py-4 rounded-2xl font-medium text-[15px] shadow-lg shadow-accent/20 active:scale-95 transition-transform">
          Unlock Premium Journal
        </button>
      </motion.div>
    );
  }

  // Build unified entry list
  const allEntries: JournalEntry[] = [
    ...(journalData?.moods ?? []).map(m => ({ kind: 'mood' as const, ...m })),
    ...(journalData?.intentions ?? []).map(i => ({ kind: 'intention' as const, ...i })),
    ...(journalData?.reflections ?? []).map(r => ({ kind: 'reflection' as const, ...r })),
    ...(journalData?.savedQuotes ?? []).map(q => ({
      kind: 'quote' as const, ...q, date: q.saved_at.substring(0, 10),
    })),
    ...(journalData?.notes ?? []).map(n => ({ kind: 'note' as const, ...n })),
  ].sort((a, b) => entryDate(b).localeCompare(entryDate(a)));

  // Derive available months for the month filter
  const availableMonths = Array.from(new Set(allEntries.map(e => entryDate(e).substring(0, 7)))).sort((a, b) => b.localeCompare(a));

  // Apply filters
  const filtered = allEntries.filter(e => {
    if (filterType !== 'all' && e.kind !== filterType) return false;
    if (filterMonth !== 'all' && !entryDate(e).startsWith(filterMonth)) return false;
    return true;
  });

  // Group by month
  const grouped: Record<string, JournalEntry[]> = {};
  filtered.forEach(e => {
    const ym = entryDate(e).substring(0, 7);
    if (!grouped[ym]) grouped[ym] = [];
    grouped[ym].push(e);
  });
  const months = Object.keys(grouped).sort((a, b) => b.localeCompare(a));

  return (
    <>
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="pb-28">

        {/* Page header */}
        <div className="flex items-center justify-between px-6 mb-5">
          <div>
            <h2 className="text-[22px] font-bold text-text-main">My Journal</h2>
            <p className="text-[12px] text-[#5a5a5a] mt-0.5">Your story, day by day</p>
          </div>
          <button onClick={() => setShowNoteSheet(true)}
            className="w-11 h-11 bg-accent rounded-full flex items-center justify-center shadow-lg shadow-accent/25 active:scale-90 transition-transform">
            <Plus size={20} className="text-white" />
          </button>
        </div>

        {/* Type filter pills */}
        <div className="flex gap-2 overflow-x-auto pb-1 px-6 mb-4" style={{ scrollbarWidth: 'none' }}>
          {TYPE_FILTERS.map(f => (
            <button key={f.id} onClick={() => setFilterType(f.id)}
              className={cn('px-4 py-2 rounded-2xl text-[12px] font-semibold whitespace-nowrap transition-all shrink-0',
                filterType === f.id ? 'bg-accent text-white shadow-md shadow-accent/20' : 'bg-card text-[#5a5a5a]')}>
              {f.label}
            </button>
          ))}
        </div>

        {/* Month filter */}
        {availableMonths.length > 1 && (
          <div className="px-6 mb-5">
            <div className="relative">
              <select
                value={filterMonth}
                onChange={e => setFilterMonth(e.target.value)}
                className="w-full bg-card text-text-main text-[13px] font-medium rounded-2xl py-3 pl-4 pr-10 border-none outline-none appearance-none shadow-sm">
                <option value="all">All months</option>
                {availableMonths.map(ym => (
                  <option key={ym} value={ym}>{fmtMonthLabel(ym)}</option>
                ))}
              </select>
              <ChevronDown size={16} className="absolute right-4 top-1/2 -translate-y-1/2 text-[#5a5a5a] pointer-events-none" />
            </div>
          </div>
        )}

        {/* Loading */}
        {loading && (
          <div className="flex flex-col items-center justify-center py-20">
            <p className="text-[#5a5a5a] text-[14px]">Loading your journal…</p>
          </div>
        )}

        {/* Empty state */}
        {!loading && allEntries.length === 0 && (
          <div className="mx-6 bg-card rounded-[24px] p-10 text-center shadow-sm">
            <p className="text-4xl mb-4">📖</p>
            <p className="text-[16px] font-bold text-text-main mb-2">Your journal awaits</p>
            <p className="text-[13px] text-[#5a5a5a] leading-relaxed">
              Check in with your mood, set a morning intention, or save a quote — everything you do in the app becomes part of your journal automatically.
            </p>
          </div>
        )}

        {/* No results for filter */}
        {!loading && allEntries.length > 0 && filtered.length === 0 && (
          <div className="mx-6 bg-card rounded-[24px] p-8 text-center shadow-sm">
            <p className="text-[14px] text-[#5a5a5a]">No entries match this filter.</p>
          </div>
        )}

        {/* Timeline grouped by month */}
        {!loading && months.map(ym => (
          <div key={ym} className="mb-4">
            <MonthlyChapterCard yearMonth={ym} entries={grouped[ym]} />
            {grouped[ym].map((entry, i) => (
              <JournalEntryCard key={`${entry.kind}-${entry.id}-${i}`} entry={entry} onDelete={(id) => { handleDeleteNote(id); }} />
            ))}
          </div>
        ))}

      </motion.div>

      <AnimatePresence>
        {showNoteSheet && (
          <AddNoteSheet userId={userId} onClose={() => setShowNoteSheet(false)} onSaved={handleNoteAdded} />
        )}
      </AnimatePresence>
    </>
  );
};

// ─── Profile Screen ───────────────────────────────────────────────────────────
const ProfileScreen = ({ userName, userId, onSignOut, isPremium, onUpgrade }: {
  userName: string; userId: number | null; onSignOut: () => void; isPremium: boolean; onUpgrade: () => void;
}) => {
  const [joinedDate, setJoinedDate] = useState('');
  const [streak, setStreak] = useState(0);
  const [savedQuotes, setSavedQuotes] = useState<api.SavedQuote[]>([]);
  const [showNotifications, setShowNotifications] = useState(false);
  const [showPrivacy, setShowPrivacy] = useState(false);
  const [showHelp, setShowHelp] = useState(false);
  const [avatarUrl, setAvatarUrl] = useState<string | null>(() => localStorage.getItem('lahl_avatar'));
  const avatarInputRef = useRef<HTMLInputElement>(null);

  const handleAvatarChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = ev => {
      const result = ev.target?.result as string;
      setAvatarUrl(result);
      localStorage.setItem('lahl_avatar', result);
    };
    reader.readAsDataURL(file);
  };

  useEffect(() => {
    if (!userId) return;
    api.getUser(userId).then(u => setJoinedDate(fmtJoinDate(u.created_at))).catch(() => {});
    api.getStreak(userId).then(({ streak }) => setStreak(streak)).catch(() => {});
    api.getSavedQuotes(userId).then(setSavedQuotes).catch(() => {});
  }, [userId]);

  const settingsItems = [
    { label: 'Notifications', icon: '🔔', action: () => setShowNotifications(true) },
    { label: 'Privacy', icon: '🔒', action: () => setShowPrivacy(true) },
    { label: 'Help Center', icon: '❓', action: () => setShowHelp(true) },
  ];

  return (
    <>
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="pb-28 px-6 text-left">
        <div className="flex items-center gap-5 mb-8 mt-4">
          <button onClick={() => avatarInputRef.current?.click()}
            className="relative w-20 h-20 rounded-full shrink-0 group focus:outline-none">
            {avatarUrl
              ? <img src={avatarUrl} alt="Profile" className="w-20 h-20 rounded-full object-cover shadow-lg shadow-accent/20" />
              : <div className="w-20 h-20 rounded-full bg-accent flex items-center justify-center text-white text-2xl font-bold shadow-lg shadow-accent/20">
                  {userName[0].toUpperCase()}
                </div>
            }
            <div className="absolute inset-0 rounded-full bg-black/30 opacity-0 group-hover:opacity-100 group-active:opacity-100 transition-opacity flex items-center justify-center">
              <Camera size={20} className="text-white" />
            </div>
          </button>
          <input ref={avatarInputRef} type="file" accept="image/*" className="hidden" onChange={handleAvatarChange} />
          <div>
            <h2 className="text-[22px] font-bold text-text-main leading-tight">{userName}</h2>
            <p className="text-[12px] text-[#5a5a5a] mt-0.5">{joinedDate ? `Joined ${joinedDate}` : 'Welcome!'}{streak > 0 ? ` · 🔥 ${streak} day streak` : ''}</p>
            {isPremium && (
              <span className="inline-flex items-center gap-1 text-[11px] font-bold text-[#d4af37] mt-1.5">
                <Crown size={11} className="fill-[#d4af37]" /> Premium Member
              </span>
            )}
          </div>
        </div>

        <div className="mb-8">
          <div className="flex justify-between items-center mb-4">
            <p className="text-[17px] font-bold text-text-main">Saved Quotes</p>
            <span className="text-[12px] text-[#5a5a5a]">{savedQuotes.length} saved</span>
          </div>
          {savedQuotes.length === 0
            ? <div className="bg-card rounded-[24px] p-8 text-center shadow-sm">
                <p className="text-3xl mb-3">🩷</p>
                <p className="text-[14px] font-medium text-text-main mb-1">Nothing saved yet</p>
                <p className="text-[12px] text-[#5a5a5a] leading-snug">Tap the heart on any quote in Explore to save it here</p>
              </div>
            : <div className="space-y-3">
                {savedQuotes.map(q => (
                  <div key={q.id} className="bg-card rounded-[24px] p-5 shadow-sm">
                    <p className="text-[13px] font-playfair italic text-text-main leading-relaxed mb-3">"{q.quote_text}"</p>
                    <div className="flex items-center justify-between">
                      <p className="text-[10px] font-bold text-[#5a5a5a] tracking-wider uppercase">{q.author}</p>
                      {q.category && <span className="text-[10px] bg-accent/10 text-accent font-semibold px-2 py-0.5 rounded-full">{q.category}</span>}
                    </div>
                  </div>
                ))}
              </div>
          }
        </div>

        {isPremium ? (
          <div className="bg-card rounded-[24px] p-6 mb-8 shadow-sm border border-[#d4af37]/20 flex items-center gap-4">
            <div className="w-12 h-12 bg-[#fff8ed] rounded-2xl flex items-center justify-center shrink-0">
              <Crown size={22} className="text-[#d4af37] fill-[#d4af37]" />
            </div>
            <div>
              <p className="text-[15px] font-bold text-text-main">Premium Member</p>
              <p className="text-[12px] text-[#5a5a5a] mt-0.5 leading-snug">All features unlocked. Thank you for your support 🌸</p>
            </div>
          </div>
        ) : (
          <div className="bg-accent rounded-[24px] p-7 text-white mb-8 shadow-xl shadow-accent/20">
            <div className="flex justify-between items-start mb-4">
              <div>
                <p className="text-[11px] font-bold tracking-widest uppercase opacity-70 mb-1">Unlock More</p>
                <h3 className="text-[20px] font-bold">Premium</h3>
              </div>
              <Crown size={24} className="fill-white opacity-80" />
            </div>
            <ul className="text-[13px] space-y-2 mb-6 opacity-90">
              {PREMIUM_FEATURES.map((f, i) => <li key={i}>{f.icon}  {f.title}</li>)}
            </ul>
            <button onClick={onUpgrade} className="w-full bg-white text-accent py-4 rounded-2xl font-medium text-[15px] shadow-sm active:scale-95 transition-transform">
              Upgrade to Premium
            </button>
          </div>
        )}

        <div className="space-y-px bg-card/50 rounded-[24px] overflow-hidden border border-card mb-8">
          {settingsItems.map((item, i) => (
            <button key={i} onClick={item.action}
              className="w-full flex items-center justify-between px-6 py-5 hover:bg-card/80 transition-colors border-b border-card/60 last:border-0">
              <div className="flex items-center gap-3">
                <span className="text-[18px]">{item.icon}</span>
                <span className="text-[14px] font-medium text-text-main">{item.label}</span>
              </div>
              <ChevronRight size={18} className="text-gray-300" />
            </button>
          ))}
          <button onClick={onSignOut}
            className="w-full flex items-center px-6 py-5 hover:bg-red-50/30 transition-colors gap-3">
            <span className="text-[18px]">👋</span>
            <span className="text-[14px] font-semibold text-red-400">Sign Out</span>
          </button>
        </div>
      </motion.div>

      <AnimatePresence>
        {showNotifications && <NotificationsSheet userId={userId} onClose={() => setShowNotifications(false)} />}
      </AnimatePresence>
      <AnimatePresence>
        {showPrivacy && <PrivacySheet onClose={() => setShowPrivacy(false)} />}
      </AnimatePresence>
      <AnimatePresence>
        {showHelp && <HelpCenterSheet onClose={() => setShowHelp(false)} />}
      </AnimatePresence>
    </>
  );
};

// ─── Nudge Card ───────────────────────────────────────────────────────────────
const NUDGE_CONTEXT: Record<string, { headline: string; sub: string }> = {
  morning:   { headline: 'How are you feeling today? 🌸', sub: 'Take a moment to check in with yourself.' },
  afternoon: { headline: 'Still time to pause today 🌸',  sub: 'A gentle check-in, whenever you\'re ready.' },
  evening:   { headline: 'Before the day slips away 🌸',  sub: 'Come back to yourself before you rest tonight.' },
  general:   { headline: 'How are you feeling today? 🌸', sub: 'Take a moment to check in with yourself.' },
};
const NudgeCard = ({ nudge, onDismiss }: { nudge: api.Nudge; onDismiss: () => void }) => {
  const ctx = NUDGE_CONTEXT[nudge.nudge_type] ?? NUDGE_CONTEXT.general;
  return (
    <motion.div className="fixed inset-0 z-[100] flex items-end justify-center" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
      <div className="absolute inset-0 bg-black/30" onClick={onDismiss} />
      <motion.div className="relative w-full max-w-md bg-bg rounded-t-[32px] px-8 pt-8 pb-14 shadow-2xl"
        initial={{ y: '100%' }} animate={{ y: 0 }} exit={{ y: '100%' }} transition={{ type: 'spring', damping: 28, stiffness: 300 }}>
        <button onClick={onDismiss} className="absolute top-5 right-6 text-gray-300 hover:text-[#5a5a5a]"><X size={20} /></button>
        <div className="flex flex-col gap-5">
          <div className="flex items-center gap-3">
            <span className="text-3xl">🌸</span>
            <div>
              <p className="text-[15px] font-bold text-text-main leading-snug">{ctx.headline}</p>
              <p className="text-[12px] text-[#5a5a5a] mt-0.5">{ctx.sub}</p>
            </div>
          </div>
          {nudge.quote_text && (
            <div className="bg-card rounded-[24px] px-6 py-5">
              <div className="w-6 h-0.5 bg-accent mb-4" />
              <p className="text-[15px] font-playfair italic text-text-main leading-relaxed mb-3">"{nudge.quote_text}"</p>
              <p className="text-[11px] font-bold text-[#5a5a5a] tracking-wider uppercase">{nudge.author}</p>
            </div>
          )}
          <button onClick={onDismiss} className="w-full bg-accent text-white py-4 rounded-2xl font-medium text-[15px] shadow-lg shadow-accent/20 active:scale-95 transition-transform">
            That's what I needed ✨
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
};

// ─── Onboarding Flow ──────────────────────────────────────────────────────────
const OnboardingFlow = ({ onComplete }: { onComplete: (name: string, intention: string, notifTime: string, preferredCategory: string) => Promise<void> }) => {
  const [step, setStep] = useState(0);
  const [name, setName] = useState('');
  const [selected, setSelected] = useState<string[]>([]);
  const [preferredCategory, setPreferredCategory] = useState('');
  const [intention, setIntention] = useState('');
  const [notifTime, setNotifTime] = useState('08:00');
  const [loading, setLoading] = useState(false);

  const toggleReason = (label: string) =>
    setSelected(p => p.includes(label) ? p.filter(x => x !== label) : [...p, label]);

  const handleFinish = async () => {
    setLoading(true);
    await onComplete(name.trim() || 'Friend', intention.trim(), notifTime, preferredCategory);
  };

  return (
    <div className="min-h-screen bg-bg">
      <div className="max-w-md mx-auto min-h-screen flex flex-col">
        <AnimatePresence mode="wait">
          {step === 0 && (
            <motion.div key="welcome" initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -16 }}
              className="flex flex-col items-center justify-between flex-1 px-8 py-16 text-center">
              <div />
              <div className="flex flex-col items-center gap-8">
                <img src="/logo.png" alt="Live a Happy Life" className="w-32 h-32 rounded-full object-cover shadow-2xl shadow-accent/20" />
                <div>
                  <h1 className="text-[26px] font-bold text-text-main leading-tight mb-4">Live a Happy Life</h1>
                  <p className="text-[16px] text-[#5a5a5a] leading-relaxed max-w-[280px] mx-auto">Your warm daily companion for emotional wellbeing, growth, and reflection.</p>
                </div>
                <p className="text-[12px] text-[#5a5a5a]">Trusted by a community of 2 million people</p>
              </div>
              <button onClick={() => setStep(1)} className="w-full bg-accent text-white py-4 rounded-2xl font-medium text-[16px] shadow-lg shadow-accent/20 active:scale-95 transition-transform">
                Begin your journey
              </button>
            </motion.div>
          )}
          {step === 1 && (
            <motion.div key="reasons" initial={{ opacity: 0, x: 40 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -40 }}
              className="flex flex-col justify-between flex-1 px-8 py-12">
              <div>
                <div className="flex items-center gap-2 mb-8">
                  <div className="flex gap-1.5"><div className="w-6 h-1.5 rounded-full bg-accent" /><div className="w-6 h-1.5 rounded-full bg-gray-200" /><div className="w-6 h-1.5 rounded-full bg-gray-200" /></div>
                  <span className="text-[11px] text-[#5a5a5a] font-medium">Step 1 of 3</span>
                </div>
                <h2 className="text-[28px] font-bold text-text-main leading-tight mb-2">What brings you here today?</h2>
                <p className="text-[14px] text-[#5a5a5a] mb-6">Choose everything that feels true — and let us know your name.</p>
                <input type="text" value={name} onChange={e => setName(e.target.value)}
                  placeholder="What should we call you? (optional)"
                  className="w-full bg-card rounded-2xl py-3.5 px-5 text-[14px] text-text-main border-2 border-transparent focus:border-accent/40 outline-none transition-all placeholder:text-gray-300 mb-5 font-medium" />
                <div className="grid grid-cols-1 gap-3">
                  {ONBOARDING_REASONS.map((r, i) => (
                    <button key={i} onClick={() => toggleReason(r.label)}
                      className={cn('flex items-center gap-4 px-5 py-4 rounded-2xl border-2 text-left transition-all active:scale-[0.98]',
                        selected.includes(r.label) ? 'bg-accent/10 border-accent' : 'bg-card border-transparent')}>
                      <span className="text-2xl">{r.emoji}</span>
                      <span className="text-[15px] font-semibold text-text-main">{r.label}</span>
                    </button>
                  ))}
                </div>
              </div>
              <button onClick={() => setStep(2)} className="w-full bg-accent text-white py-4 rounded-2xl font-bold text-[16px] shadow-lg shadow-accent/20 active:scale-95 transition-transform mt-8">
                Continue
              </button>
            </motion.div>
          )}

          {/* Step 2: Choose focus category */}
          {step === 2 && (
            <motion.div key="focus" initial={{ opacity: 0, x: 40 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -40 }}
              className="flex flex-col justify-between flex-1 px-8 py-12">
              <div>
                <div className="flex items-center gap-2 mb-8">
                  <div className="flex gap-1.5">
                    <div className="w-6 h-1.5 rounded-full bg-accent" />
                    <div className="w-6 h-1.5 rounded-full bg-accent" />
                    <div className="w-6 h-1.5 rounded-full bg-gray-200" />
                  </div>
                  <span className="text-[11px] text-[#5a5a5a] font-medium">Step 2 of 3</span>
                </div>
                <h2 className="text-[28px] font-bold text-text-main leading-tight mb-2">What do you want to focus on?</h2>
                <p className="text-[14px] text-[#5a5a5a] mb-7">We'll personalise your daily quotes and content around this.</p>
                <div className="grid grid-cols-2 gap-3">
                  {CATEGORIES.map(cat => (
                    <button key={cat.id} onClick={() => setPreferredCategory(cat.title)}
                      className={cn('flex flex-col items-start gap-3 p-5 rounded-[22px] border-2 text-left transition-all active:scale-[0.97]',
                        preferredCategory === cat.title ? 'bg-accent/10 border-accent' : 'bg-card border-transparent')}>
                      <span className="text-3xl">{cat.emoji}</span>
                      <span className="text-[14px] font-semibold text-text-main leading-tight">{cat.title}</span>
                    </button>
                  ))}
                </div>
              </div>
              <div className="flex gap-3 mt-8">
                <button onClick={() => setStep(3)} className="px-5 py-4 text-[14px] text-[#5a5a5a] font-medium">
                  Skip
                </button>
                <button onClick={() => setStep(3)} disabled={!preferredCategory}
                  className="flex-1 bg-accent text-white py-4 rounded-2xl font-bold text-[16px] shadow-lg shadow-accent/20 active:scale-95 transition-transform disabled:opacity-50">
                  Continue
                </button>
              </div>
            </motion.div>
          )}

          {/* Step 3: Intention + Notifications */}
          {step === 3 && (
            <motion.div key="intention" initial={{ opacity: 0, x: 40 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -40 }}
              className="flex flex-col justify-between flex-1 px-8 py-12">
              <div>
                <div className="flex items-center gap-2 mb-8">
                  <div className="flex gap-1.5">
                    <div className="w-6 h-1.5 rounded-full bg-accent" />
                    <div className="w-6 h-1.5 rounded-full bg-accent" />
                    <div className="w-6 h-1.5 rounded-full bg-accent" />
                  </div>
                  <span className="text-[11px] text-[#5a5a5a] font-medium">Step 3 of 3</span>
                </div>
                <h2 className="text-[28px] font-bold text-text-main leading-tight mb-3">Set your first morning intention</h2>
                <p className="text-[14px] text-[#5a5a5a] leading-relaxed mb-6">A morning intention is a single guiding thought for your day.</p>
                <textarea value={intention} onChange={e => setIntention(e.target.value)} rows={4}
                  placeholder="e.g. Today I will be present, patient, and kind to myself…"
                  className="w-full bg-card rounded-2xl py-4 px-5 text-[15px] text-text-main border-2 border-transparent focus:border-accent/40 outline-none transition-all placeholder:text-[#5a5a5a] resize-none leading-relaxed font-medium mb-6" />
                <p className="text-[12px] font-semibold text-[#5a5a5a] mb-3">When should we send your daily quote?</p>
                <div className="flex gap-2">
                  {NOTIFICATION_TIMES.map(t => (
                    <button key={t.value} onClick={() => setNotifTime(t.value)}
                      className={cn('flex-1 py-3 rounded-xl text-[13px] font-semibold transition-all',
                        notifTime === t.value ? 'bg-accent text-white' : 'bg-card text-[#5a5a5a]')}>
                      {t.label}
                    </button>
                  ))}
                </div>
                <p className="text-[11px] text-[#5a5a5a] mt-2 text-center">You can change this any time in settings.</p>
              </div>
              <button onClick={handleFinish} disabled={loading} className="w-full bg-accent text-white py-4 rounded-2xl font-bold text-[16px] shadow-lg shadow-accent/20 active:scale-95 transition-transform mt-8 disabled:opacity-70">
                {loading ? 'Setting up your space…' : 'Take me in ✨'}
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};

// ─── Main App ─────────────────────────────────────────────────────────────────
export default function App() {
  const [view, setView] = useState<AppView>(() =>
    localStorage.getItem('lahl_user_id') && localStorage.getItem('lahl_name') ? 'app' : 'auth'
  );
  const [screen, setScreen] = useState<Screen>(() => {
    const demo = localStorage.getItem('lahl_demo_screen') as Screen | null;
    if (demo) { localStorage.removeItem('lahl_demo_screen'); return demo; }
    return 'home';
  });
  const [selectedMood, setSelectedMood] = useState<number | null>(null);
  const [upgradeFeature, setUpgradeFeature] = useState<string | null>(null);
  const [userName, setUserName] = useState<string | null>(() => localStorage.getItem('lahl_name'));
  const [userId, setUserId] = useState<number | null>(() => {
    const id = localStorage.getItem('lahl_user_id');
    return id ? parseInt(id, 10) : null;
  });
  const [pendingUserId, setPendingUserId] = useState<number | null>(null);
  const [streak, setStreak] = useState(0);
  const [pendingNudge, setPendingNudge] = useState<api.Nudge | null>(null);
  const [activeCategory, setActiveCategory] = useState<Category | null>(() => {
    const demo = localStorage.getItem('lahl_demo_category');
    if (demo) { localStorage.removeItem('lahl_demo_category'); return CATEGORIES.find(c => c.title === demo) ?? null; }
    return null;
  });
  const [savedQuoteIds, setSavedQuoteIds] = useState<Set<number>>(new Set());
  const [todayIntention, setTodayIntention] = useState<string | null>(() => localStorage.getItem('lahl_first_intention'));
  const [showIntention, setShowIntention] = useState(false);
  const [showWindDown, setShowWindDown] = useState(false);
  const [showWeeklyReport, setShowWeeklyReport] = useState(false);
  const [preferredCategory, setPreferredCategory] = useState<string | null>(() => localStorage.getItem('lahl_preferred_category'));
  const [isPremium, setIsPremium] = useState<boolean>(() => localStorage.getItem('lahl_is_premium') === 'true');

  // Register service worker
  useEffect(() => {
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.register('/sw.js').catch(err => console.error('[SW]', err));
    }
  }, []);

  // Handle Stripe payment success redirect
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const payment = params.get('payment');
    const uid = params.get('uid');
    if (payment === 'success' && uid) {
      const numUid = parseInt(uid, 10);
      window.history.replaceState({}, '', '/');
      api.verifyPayment(numUid).then(({ premium }) => {
        if (premium) {
          setIsPremium(true);
          localStorage.setItem('lahl_is_premium', 'true');
        }
      }).catch(() => {});
    }
  }, []);

  // Load premium status from server
  useEffect(() => {
    if (!userId) return;
    api.getUserPremium(userId).then(({ is_premium }) => {
      setIsPremium(is_premium);
      localStorage.setItem('lahl_is_premium', is_premium ? 'true' : 'false');
    }).catch(() => {});
  }, [userId]);

  // Fetch today's intention from DB when app loads
  useEffect(() => {
    if (!userId || view !== 'app') return;
    api.getTodayIntention(userId).then(i => {
      if (i) { setTodayIntention(i.intention_text); localStorage.setItem('lahl_first_intention', i.intention_text); }
    }).catch(() => {});
  }, [userId, view]);

  // Streak
  useEffect(() => {
    if (!userId) return;
    api.getStreak(userId).then(({ streak }) => setStreak(streak)).catch(() => {});
  }, [userId, selectedMood]);

  // Saved quotes
  useEffect(() => {
    if (!userId) return;
    api.getSavedQuotes(userId).then(qs => setSavedQuoteIds(new Set(qs.map(q => q.id)))).catch(() => {});
  }, [userId]);

  // Nudge
  useEffect(() => {
    if (selectedMood === null) return;
    setPendingNudge(null);
    localStorage.setItem('lahl_last_checkin', new Date().toISOString().split('T')[0]);
    localStorage.removeItem('lahl_nudge_dismissed');
  }, [selectedMood]);

  useEffect(() => {
    if (!userId) return;
    const checkNudge = async () => {
      const todayStr = new Date().toISOString().split('T')[0];
      if (localStorage.getItem('lahl_nudge_dismissed') === todayStr) return;
      if (localStorage.getItem('lahl_last_checkin') === todayStr) return;
      const dbNudge = await api.getPendingNudge(userId).catch(() => null);
      if (dbNudge) { setPendingNudge(dbNudge); return; }
      const hour = new Date().getHours();
      if (hour >= 10) setPendingNudge({ id: -1, quote_text: '', author: '', nudge_type: hour < 12 ? 'morning' : hour < 17 ? 'afternoon' : 'evening' });
    };
    const onVisibility = () => { if (document.visibilityState === 'visible') checkNudge(); };
    checkNudge();
    document.addEventListener('visibilitychange', onVisibility);
    return () => document.removeEventListener('visibilitychange', onVisibility);
  }, [userId]);

  const handleDismissNudge = () => {
    if (!pendingNudge) return;
    if (pendingNudge.id > 0) api.dismissNudge(pendingNudge.id).catch(() => {});
    localStorage.setItem('lahl_nudge_dismissed', new Date().toISOString().split('T')[0]);
    setPendingNudge(null);
  };

  const handleToggleSaved = (quoteId: number) => {
    if (!userId) return;
    const isSaved = savedQuoteIds.has(quoteId);
    setSavedQuoteIds(prev => { const next = new Set(prev); isSaved ? next.delete(quoteId) : next.add(quoteId); return next; });
    if (isSaved) api.unsaveQuote(userId, quoteId).catch(() => {});
    else api.saveQuote(userId, quoteId).catch(() => {});
  };

  // Auth handlers
  const handleSignupSuccess = (uid: number) => {
    setPendingUserId(uid);
    setView('onboarding');
  };

  const handleLoginSuccess = (uid: number, name: string) => {
    localStorage.setItem('lahl_user_id', String(uid));
    localStorage.setItem('lahl_name', name);
    setUserId(uid);
    setUserName(name);
    setView('app');
  };

  const handleOnboardingComplete = async (name: string, intention: string, notifTime: string, preferredCat: string) => {
    try {
      const finalUserId = pendingUserId!;
      const finalName = name || 'Friend';
      await api.updateUser(finalUserId, { name: finalName, notification_time: notifTime });
      if (intention) {
        await api.saveIntention(finalUserId, intention);
        localStorage.setItem('lahl_first_intention', intention);
        setTodayIntention(intention);
      }
      if (preferredCat) {
        localStorage.setItem('lahl_preferred_category', preferredCat);
        setPreferredCategory(preferredCat);
      }
      localStorage.setItem('lahl_user_id', String(finalUserId));
      localStorage.setItem('lahl_name', finalName);
      setUserId(finalUserId);
      setUserName(finalName);
      subscribeToPush(finalUserId, notifTime).catch(() => {});
      setView('app');
    } catch (err) {
      console.error('Onboarding error:', err);
    }
  };

  const handleSignOut = () => {
    ['lahl_user_id', 'lahl_name', 'lahl_first_intention', 'lahl_last_checkin', 'lahl_nudge_dismissed', 'lahl_preferred_category', 'lahl_is_premium', 'lahl_notif_time'].forEach(k => localStorage.removeItem(k));
    setUserId(null); setUserName(null); setSelectedMood(null);
    setSavedQuoteIds(new Set()); setActiveCategory(null);
    setTodayIntention(null); setPendingUserId(null); setPreferredCategory(null);
    setIsPremium(false); setView('auth');
  };

  const handlePremiumUnlocked = () => {
    setIsPremium(true);
    localStorage.setItem('lahl_is_premium', 'true');
    setUpgradeFeature(null);
  };

  if (view === 'auth') return <AuthScreen onSignupSuccess={handleSignupSuccess} onLoginSuccess={handleLoginSuccess} />;
  if (view === 'onboarding') return <OnboardingFlow onComplete={handleOnboardingComplete} />;

  const renderScreen = () => {
    switch (screen) {
      case 'home':    return <HomeScreen selectedMood={selectedMood} setSelectedMood={setSelectedMood} onPremium={setUpgradeFeature} userName={userName!} userId={userId} todayIntention={todayIntention} onOpenIntention={() => setShowIntention(true)} onOpenWindDown={() => setShowWindDown(true)} preferredCategory={preferredCategory ?? undefined} />;
      case 'explore': return <ExploreScreen onSelectCategory={setActiveCategory} preferredCategory={preferredCategory ?? undefined} />;
      case 'reflect': return <ReflectScreen todayMood={selectedMood} onOpenIntention={() => setShowIntention(true)} onOpenWindDown={() => setShowWindDown(true)} onOpenWeeklyReport={() => setShowWeeklyReport(true)} userId={userId} />;
      case 'grow':    return <GrowScreen onPremium={setUpgradeFeature} userId={userId} isPremium={isPremium} />;
      case 'journal': return <JournalScreen userId={userId} isPremium={isPremium} onUpgrade={() => setUpgradeFeature('Personal Growth Journal')} />;
      case 'profile': return <ProfileScreen userName={userName!} userId={userId} onSignOut={handleSignOut} isPremium={isPremium} onUpgrade={() => setUpgradeFeature('Premium')} />;
      default:        return null;
    }
  };

  return (
    <div className="min-h-screen bg-bg selection:bg-accent/20">
      <div className="max-w-md mx-auto relative min-h-screen">
        <Header streak={streak} />
        <main className="pt-2">
          <AnimatePresence mode="wait">
            <motion.div key={screen} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.2 }}>
              {renderScreen()}
            </motion.div>
          </AnimatePresence>
        </main>
        <Navbar active={screen} setScreen={setScreen} />
      </div>

      {/* Category overlay */}
      <AnimatePresence>
        {activeCategory && <CategoryScreen category={activeCategory} userId={userId} savedQuoteIds={savedQuoteIds} onToggleSaved={handleToggleSaved} onBack={() => setActiveCategory(null)} isPremium={isPremium} />}
      </AnimatePresence>

      {/* Morning Intention overlay */}
      <AnimatePresence>
        {showIntention && <MorningIntentionScreen userId={userId} initialIntention={todayIntention} onSave={text => { setTodayIntention(text); localStorage.setItem('lahl_first_intention', text); }} onClose={() => setShowIntention(false)} />}
      </AnimatePresence>

      {/* Evening Wind-Down overlay */}
      <AnimatePresence>
        {showWindDown && <EveningWindDownScreen userId={userId} onClose={() => setShowWindDown(false)} />}
      </AnimatePresence>

      {/* Weekly Report overlay */}
      <AnimatePresence>
        {showWeeklyReport && <WeeklyReportScreen userId={userId} onClose={() => setShowWeeklyReport(false)} />}
      </AnimatePresence>

      {/* Upgrade screen */}
      <AnimatePresence>
        {upgradeFeature && <UpgradeScreen feature={upgradeFeature} userId={userId} onClose={() => setUpgradeFeature(null)} onPremiumUnlocked={handlePremiumUnlocked} />}
      </AnimatePresence>

      {/* Nudge */}
      <AnimatePresence>
        {pendingNudge && <NudgeCard nudge={pendingNudge} onDismiss={handleDismissNudge} />}
      </AnimatePresence>
    </div>
  );
}
