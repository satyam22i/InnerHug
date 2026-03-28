'use client';

import { useState, useId } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  DragEndEvent,
  DragStartEvent,
  DragOverlay,
} from '@dnd-kit/core';
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { ChevronDown, GripVertical, HelpCircle, Shield, Bot, DollarSign, Lock, XCircle, Users } from 'lucide-react';

// ─── FAQ Data ─────────────────────────────────────────────────────────────────

interface FAQItem {
  id: string;
  question: string;
  answer: string;
  icon: React.ElementType;
  accentColor: string;
}

const INITIAL_FAQS: FAQItem[] = [
  {
    id: 'faq-1',
    icon: Bot,
    accentColor: 'from-purple-500/30 to-indigo-500/20',
    question: 'What is InnerHug, and how does it work?',
    answer:
      'InnerHug is an AI-powered emotional wellness platform designed to provide you with a safe, non-judgmental space to explore your feelings, navigate everyday challenges, and focus on your mental well-being. By using advanced AI technology, InnerHug understands and responds to your emotions in real-time, offering personalized insights and gentle guidance through difficult moments.',
  },
  {
    id: 'faq-2',
    icon: Shield,
    accentColor: 'from-violet-500/30 to-purple-500/20',
    question: 'Is InnerHug a replacement for professional therapy?',
    answer:
      'While InnerHug offers compassionate support and a listening ear whenever you need it, it is not a substitute for professional therapy or medical treatment. It is designed to be an accessible, everyday companion to help you manage your emotional wellness and process your feelings alongside any professional care you may receive.',
  },
  {
    id: 'faq-3',
    icon: HelpCircle,
    accentColor: 'from-indigo-500/30 to-violet-500/20',
    question: 'How does InnerHug help?',
    answer:
      'InnerHug is equipped to assist with a wide range of emotional wellness topics, including managing stress and anxiety, building emotional resilience, improving relationships, achieving personal goals, and practicing self-compassion.\n\nBecause everyone experiences emotions differently, InnerHug personalizes your experience by letting you connect with three distinct companions:\n\n• Buddy — A casual, relatable companion to vent to, share everyday challenges with, or simply talk things out without any pressure or judgment.\n\n• Mother — A nurturing presence that provides deep comfort, unconditional empathy, gentle reassurance, and a feeling of warmth and safety.\n\n• Sage — A calm, grounded guide that offers objective wisdom and clarity to help you navigate complex situations and find a fresh perspective.',
  },
  {
    id: 'faq-4',
    icon: DollarSign,
    accentColor: 'from-pink-500/30 to-purple-500/20',
    question: 'How much does InnerHug cost?',
    answer:
      'InnerHug offers a free starter version with basic features with the Buddy companion, and a premium plan that provides additional benefits like deeper insights, enhanced personalization, and access to Sage and Mother. The plan starts from ₹199 / month.',
  },
  {
    id: 'faq-5',
    icon: Lock,
    accentColor: 'from-emerald-500/25 to-indigo-500/20',
    question: 'Are my conversations private and secure?',
    answer:
      'Absolutely. We understand that emotional wellness requires a foundation of trust. Your conversations with InnerHug are strictly confidential and protected with encryption at rest, ensuring your personal thoughts, feelings, and data remain entirely private.',
  },
  {
    id: 'faq-6',
    icon: XCircle,
    accentColor: 'from-rose-500/25 to-pink-500/20',
    question: 'How do I cancel my subscription?',
    answer:
      'You can cancel your subscription at any time by submitting a request through our contact page. There are no cancellation fees, and you\'ll have access to premium features until the end of your billing cycle.',
  },
  {
    id: 'faq-7',
    icon: Users,
    accentColor: 'from-sky-500/25 to-indigo-500/20',
    question: 'What\'s our Anonymous Community?',
    answer:
      'It is a dedicated space to share your feelings completely unseen. You can post anything without fear of judgment and receive uplifting support from others who are navigating similar journeys.\n\nTo ensure your absolute privacy, every post is fully encrypted at rest, allowing you to connect, give support, and receive empathy in a beautifully safe, unknown environment.',
  },
];

// ─── Single Sortable FAQ Item ──────────────────────────────────────────────────

function SortableFAQItem({
  item,
  isOpen,
  onToggle,
  isDragging,
}: {
  item: FAQItem;
  isOpen: boolean;
  onToggle: () => void;
  isDragging: boolean;
}) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging: isSortableDragging,
  } = useSortable({ id: item.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isSortableDragging ? 0.35 : 1,
  };

  return (
    <div ref={setNodeRef} style={style} className="relative">
      <div
        className={`group relative rounded-2xl border bg-white/[0.04] backdrop-blur-xl transition-all duration-300 overflow-hidden
          ${isOpen
            ? 'border-purple-500/40 shadow-[0_0_40px_rgba(139,92,246,0.18)]'
            : 'border-white/[0.08] hover:border-purple-500/25 hover:shadow-[0_0_24px_rgba(139,92,246,0.10)]'
          }
        `}
      >
        {/* Gradient accent line at top when open */}
        {isOpen && (
          <div className={`absolute top-0 inset-x-0 h-[2px] bg-gradient-to-r ${item.accentColor} opacity-80`} />
        )}

        {/* Question row */}
        <div className="flex items-center gap-3 p-5 sm:p-6 cursor-pointer select-none" onClick={onToggle}>
          {/* Drag handle */}
          <button
            className="shrink-0 flex items-center justify-center w-7 h-7 rounded-lg text-white/20 hover:text-purple-300/60 hover:bg-purple-500/10 transition-all cursor-grab active:cursor-grabbing touch-none"
            aria-label="Drag to reorder"
            {...attributes}
            {...listeners}
            onClick={(e) => e.stopPropagation()}
          >
            <GripVertical className="w-4 h-4" />
          </button>

          {/* Icon */}
          <div className={`shrink-0 w-9 h-9 rounded-xl bg-gradient-to-br ${item.accentColor} border border-white/10 flex items-center justify-center`}>
            <item.icon className="w-4 h-4 text-purple-200" />
          </div>

          {/* Question text */}
          <span className="flex-1 text-white/85 font-semibold text-[15px] sm:text-base leading-snug pr-2">
            {item.question}
          </span>

          {/* Chevron */}
          <motion.div
            animate={{ rotate: isOpen ? 180 : 0 }}
            transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
            className="shrink-0 w-7 h-7 rounded-full bg-purple-500/10 border border-purple-400/20 flex items-center justify-center"
          >
            <ChevronDown className="w-4 h-4 text-purple-300/70" />
          </motion.div>
        </div>

        {/* Answer */}
        <AnimatePresence initial={false}>
          {isOpen && (
            <motion.div
              key="answer"
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.38, ease: [0.22, 1, 0.36, 1] }}
              className="overflow-hidden"
            >
              <div className="px-5 sm:px-6 pb-6 pt-0 pl-[calc(1.25rem+1.75rem+2.25rem+0.75rem+0.75rem)] sm:pl-[calc(1.5rem+1.75rem+2.25rem+0.75rem+0.75rem)]">
                <div className="w-full h-px bg-gradient-to-r from-purple-500/20 via-white/5 to-transparent mb-4" />
                {item.answer.split('\n').map((line, i) => (
                  line.trim() === '' ? (
                    <div key={i} className="h-3" />
                  ) : (
                    <p key={i} className="text-white/60 text-[14px] sm:text-[15px] leading-relaxed font-light">
                      {line}
                    </p>
                  )
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}

// ─── Drag Overlay Card (ghost while dragging) ─────────────────────────────────

function DragOverlayCard({ item }: { item: FAQItem }) {
  return (
    <div className="rounded-2xl border border-purple-500/50 bg-[#13102a]/90 backdrop-blur-2xl shadow-[0_20px_60px_rgba(139,92,246,0.35)] p-5 sm:p-6 flex items-center gap-3 opacity-95">
      <div className="shrink-0 w-7 h-7 flex items-center justify-center text-purple-400/60">
        <GripVertical className="w-4 h-4" />
      </div>
      <div className={`shrink-0 w-9 h-9 rounded-xl bg-gradient-to-br ${item.accentColor} border border-white/10 flex items-center justify-center`}>
        <item.icon className="w-4 h-4 text-purple-200" />
      </div>
      <span className="flex-1 text-white/90 font-semibold text-[15px] leading-snug">{item.question}</span>
    </div>
  );
}

// ─── FAQ Section ──────────────────────────────────────────────────────────────

export default function FAQSection() {
  const [faqs, setFaqs] = useState<FAQItem[]>(INITIAL_FAQS);
  const [openId, setOpenId] = useState<string | null>(null);
  const [activeId, setActiveId] = useState<string | null>(null);

  const dndId = useId();

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 8 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  );

  function handleDragStart(event: DragStartEvent) {
    setActiveId(String(event.active.id));
    setOpenId(null); // collapse while dragging
  }

  function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event;
    setActiveId(null);
    if (over && active.id !== over.id) {
      setFaqs((items) => {
        const oldIndex = items.findIndex((i) => i.id === active.id);
        const newIndex = items.findIndex((i) => i.id === over.id);
        return arrayMove(items, oldIndex, newIndex);
      });
    }
  }

  const activeItem = faqs.find((f) => f.id === activeId) ?? null;

  return (
    <section className="relative z-10 w-full overflow-hidden py-24 px-6">
      {/* Ambient color glows — no image */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[500px] rounded-full bg-purple-700/15 blur-[140px]" />
        <div className="absolute bottom-0 right-1/4 w-[400px] h-[300px] rounded-full bg-indigo-700/12 blur-[120px]" />
        <div className="absolute top-1/3 left-1/4 w-[300px] h-[200px] rounded-full bg-violet-600/10 blur-[100px]" />
      </div>

      <div className="relative z-10 max-w-3xl mx-auto">

        {/* Section header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.7 }}
          className="text-center mb-14"
        >
          {/* Pill badge */}
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-purple-500/10 border border-purple-400/20 text-purple-300/80 text-[11px] font-extrabold uppercase tracking-[0.15em] mb-6">
            <HelpCircle className="w-3.5 h-3.5" />
            Frequently Asked Questions
          </div>

          <h2 className="text-4xl sm:text-5xl font-serif font-bold text-white leading-[1.1] mb-4">
            Got{' '}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-purple-300 via-violet-300 to-indigo-300 italic font-light">
              questions?
            </span>
          </h2>
          <p className="text-white/45 text-lg max-w-md mx-auto leading-relaxed">
            Everything you need to know about InnerHug. Drag cards to reorder them.
          </p>

          {/* Drag hint */}
          <div className="inline-flex items-center gap-2 mt-5 px-3 py-1.5 rounded-full bg-white/[0.04] border border-white/[0.08] text-white/30 text-[11px] font-medium">
            <GripVertical className="w-3 h-3" />
            Drag the grip icon to rearrange
          </div>
        </motion.div>

        {/* DnD FAQ list */}
        <DndContext
          id={dndId}
          sensors={sensors}
          collisionDetection={closestCenter}
          onDragStart={handleDragStart}
          onDragEnd={handleDragEnd}
        >
          <SortableContext items={faqs.map((f) => f.id)} strategy={verticalListSortingStrategy}>
            <motion.div
              className="flex flex-col gap-3"
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true }}
              variants={{
                hidden: {},
                visible: { transition: { staggerChildren: 0.09 } },
              }}
            >
              {faqs.map((faq) => (
                <motion.div
                  key={faq.id}
                  variants={{
                    hidden: { opacity: 0, y: 24 },
                    visible: { opacity: 1, y: 0, transition: { duration: 0.55, ease: [0.22, 1, 0.36, 1] } },
                  }}
                >
                  <SortableFAQItem
                    item={faq}
                    isOpen={openId === faq.id}
                    onToggle={() => setOpenId(openId === faq.id ? null : faq.id)}
                    isDragging={activeId === faq.id}
                  />
                </motion.div>
              ))}
            </motion.div>
          </SortableContext>

          {/* Ghost overlay while dragging */}
          <DragOverlay dropAnimation={{ duration: 220, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' }}>
            {activeItem ? <DragOverlayCard item={activeItem} /> : null}
          </DragOverlay>
        </DndContext>

        {/* Bottom note */}
        <motion.p
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6, delay: 0.5 }}
          className="text-center text-white/20 text-xs mt-10"
        >
          Still have questions?{' '}
          <a href="/contact-us" className="text-purple-400/60 hover:text-purple-300/80 transition-colors underline underline-offset-2">
            Reach out to us
          </a>
        </motion.p>
      </div>
    </section>
  );
}
