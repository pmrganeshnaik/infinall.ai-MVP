'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';

interface Project {
  id: string;
  name: string;
  imageUrl: string;
  link: string;
  type?: 'website' | 'video' | 'image';
  orientation?: 'landscape' | 'portrait';
  category: string;
}

type Category = 'all' | 'gaming' | 'fashion' | 'landing-pages' | 'dashboards' | 'ecommerce';

export function ProjectsSection() {
  const [activeTab, setActiveTab] = useState<'website' | 'content'>('website');
  const [selectedCategory, setSelectedCategory] = useState<Category>('all');
  const [isAnimating, setIsAnimating] = useState(false);

  const websiteProjects: Project[] = [
    { id: '1', name: 'Gaming Portal', imageUrl: '', link: '#', type: 'website', category: 'gaming' },
    { id: '2', name: 'Esports Platform', imageUrl: '', link: '#', type: 'website', category: 'gaming' },
    { id: '3', name: 'Fashion Boutique', imageUrl: '', link: '#', type: 'website', category: 'fashion' },
    { id: '4', name: 'Style Magazine', imageUrl: '', link: '#', type: 'website', category: 'fashion' },
    { id: '5', name: 'SaaS Landing Page', imageUrl: '', link: '#', type: 'website', category: 'landing-pages' },
    { id: '6', name: 'Product Launch Page', imageUrl: '', link: '#', type: 'website', category: 'landing-pages' },
    { id: '7', name: 'Analytics Dashboard', imageUrl: '', link: '#', type: 'website', category: 'dashboards' },
    { id: '8', name: 'Admin Panel', imageUrl: '', link: '#', type: 'website', category: 'dashboards' },
    { id: '9', name: 'Online Store', imageUrl: '', link: '#', type: 'website', category: 'ecommerce' }
  ];

  const contentProjects: Project[] = [
    { id: 'v1', name: 'Product Launch Video', imageUrl: '', link: '#', type: 'video', orientation: 'landscape', category: 'gaming' },
    { id: 'i1', name: 'Social Media Post', imageUrl: '', link: '#', type: 'image', orientation: 'portrait', category: 'fashion' },
    { id: 'v2', name: 'Tutorial Video', imageUrl: '', link: '#', type: 'video', orientation: 'landscape', category: 'landing-pages' },
    { id: 'i2', name: 'Brand Poster', imageUrl: '', link: '#', type: 'image', orientation: 'portrait', category: 'dashboards' },
    { id: 'v3', name: 'Game Trailer', imageUrl: '', link: '#', type: 'video', orientation: 'landscape', category: 'gaming' },
    { id: 'i3', name: 'Fashion Campaign', imageUrl: '', link: '#', type: 'image', orientation: 'portrait', category: 'fashion' },
    { id: 'v4', name: 'Promo Video', imageUrl: '', link: '#', type: 'video', orientation: 'landscape', category: 'ecommerce' },
    { id: 'i4', name: 'Banner Ad', imageUrl: '', link: '#', type: 'image', orientation: 'landscape', category: 'landing-pages' },
    { id: 'v5', name: 'Explainer Video', imageUrl: '', link: '#', type: 'video', orientation: 'landscape', category: 'dashboards' }
  ];

  const categories = [
    { id: 'all', name: 'All' },
    { id: 'gaming', name: 'Gaming' },
    { id: 'fashion', name: 'Fashion' },
    { id: 'landing-pages', name: 'Landing Pages' },
    { id: 'dashboards', name: 'Dashboards' },
    { id: 'ecommerce', name: 'Ecommerce' }
  ];

  const currentProjects = activeTab === 'website' ? websiteProjects : contentProjects;
  const filteredProjects = selectedCategory === 'all' ? currentProjects : currentProjects.filter(project => project.category === selectedCategory);
  const displayedProjects = filteredProjects.slice(0, 9);

  const handleTabChange = (tab: 'website' | 'content') => {
    if (tab !== activeTab) {
      setIsAnimating(true);
      setActiveTab(tab);
      setSelectedCategory('all');
      setTimeout(() => setIsAnimating(false), 800);
    }
  };

  const handleCategoryChange = (category: Category) => {
    if (category !== selectedCategory) {
      setIsAnimating(true);
      setSelectedCategory(category);
      setTimeout(() => setIsAnimating(false), 600);
    }
  };

  return (
    <section id="what-we-built" className="relative bg-transparent py-32 overflow-hidden min-h-screen flex items-center">
      <div className="absolute inset-0">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[1200px] h-[1200px] bg-[#00C2FF] opacity-[0.04] blur-[200px] rounded-full"></div>
      </div>

      <div className="relative z-10 w-full px-12">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="text-center mb-20 relative z-10"
        >
          <h2 className="text-[#FFFFFF] text-5xl tracking-tight mb-3 font-['Montserrat',sans-serif] font-bold">
            What we built
          </h2>
          <p className="text-[#C5D0DA] text-lg font-['Montserrat',sans-serif] font-medium">
            Explore projects created with Infinall
          </p>
        </motion.div>

        <div className="relative bg-white/[0.02] backdrop-blur-xl border border-white/[0.10] rounded-[3rem] p-7 shadow-2xl shadow-black/30">
          <div className="absolute inset-0 rounded-[3rem] bg-gradient-to-br from-[#00C2FF]/[0.03] via-transparent to-[#007DBE]/[0.02] pointer-events-none"></div>
          
          <div className="relative z-10">
            <div className="flex items-center justify-between mb-8">
              <div className="flex items-center gap-1 bg-white/[0.02] backdrop-blur-md border border-white/[0.08] rounded-full p-1.5 hover:border-[#00C2FF]/30 transition-all">
                <button
                  onClick={() => handleTabChange('website')}
                  className={`px-6 py-2.5 rounded-full transition-all duration-300 ${
                    activeTab === 'website'
                      ? 'bg-gradient-to-r from-[#007DBE] to-[#00C2FF] text-white shadow-lg shadow-[#00C2FF]/20'
                      : 'text-[#C5D0DA] hover:text-[#FFFFFF] hover:bg-white/5'
                  }`}
                >
                  Website
                </button>
                <button
                  onClick={() => handleTabChange('content')}
                  className={`px-6 py-2.5 rounded-full transition-all duration-300 ${
                    activeTab === 'content'
                      ? 'bg-gradient-to-r from-[#007DBE] to-[#00C2FF] text-white shadow-lg shadow-[#00C2FF]/20'
                      : 'text-[#C5D0DA] hover:text-[#FFFFFF] hover:bg-white/5'
                  }`}
                >
                  Content Generator
                </button>
              </div>

              <div className="flex gap-2">
                {categories.map((category) => (
                  <button
                    key={category.id}
                    onClick={() => handleCategoryChange(category.id as Category)}
                    className={`px-5 py-2 rounded-full transition-all duration-300 border text-sm ${
                      selectedCategory === category.id
                        ? 'bg-gradient-to-r from-[#007DBE]/20 to-[#00C2FF]/20 text-[#FFFFFF] backdrop-blur-xl border-[#00C2FF]/40 shadow-[0_0_15px_rgba(0,194,255,0.25)]'
                        : 'bg-white/[0.02] text-[#C5D0DA] hover:bg-white/[0.04] backdrop-blur-xl border-white/[0.08] hover:border-[#00C2FF]/20'
                    }`}
                  >
                    {category.name}
                  </button>
                ))}
              </div>
            </div>

            <div className="relative overflow-visible pt-4">
              <AnimatePresence mode="wait">
                <motion.div
                  key={`${activeTab}-${selectedCategory}`}
                  initial={{ 
                    clipPath: activeTab === 'website' ? 'inset(0 100% 0 0)' : 'inset(0 0 0 100%)',
                    opacity: 0
                  }}
                  animate={{ 
                    clipPath: 'inset(0 0% 0 0%)',
                    opacity: 1
                  }}
                  exit={{ 
                    clipPath: activeTab === 'website' ? 'inset(0 0 0 100%)' : 'inset(0 100% 0 0)',
                    opacity: 0
                  }}
                  transition={{ 
                    clipPath: { duration: 0.7, ease: [0.32, 0.72, 0, 1] },
                    opacity: { duration: 0.5 }
                  }}
                >
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 items-start">
                    {displayedProjects.map((project, index) => (
                      <motion.a
                        key={project.id}
                        href={project.link}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ 
                          duration: 0.5, 
                          delay: index * 0.08,
                          ease: [0.32, 0.72, 0, 1]
                        }}
                        className="group relative bg-white/[0.02] backdrop-blur-xl rounded-2xl overflow-hidden hover:bg-white/[0.04] transition-all duration-500 border border-white/[0.08] hover:border-[#00C2FF]/50 hover:shadow-[0_0_40px_rgba(0,194,255,0.3)] hover:-translate-y-2 hover:scale-[1.01]"
                      >
                        <div className="bg-gradient-to-br from-[#1A1F26] to-[#0A0F14] relative overflow-hidden flex items-center justify-center aspect-[16/10]">
                          {project.imageUrl ? (
                            <img
                              src={project.imageUrl}
                              alt={project.name}
                              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                            />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center text-[#C5D0DA]/30 relative">
                              <div className="absolute inset-0 bg-gradient-to-br from-[#00C2FF]/5 to-transparent"></div>
                              <span className="relative">Preview Image</span>
                            </div>
                          )}
                          <div className="absolute top-3 right-3 text-white text-xs px-4 py-1.5 rounded-full shadow-lg bg-gradient-to-r from-[#007DBE] to-[#00C2FF] shadow-[#00C2FF]/30">
                            {activeTab === 'website' ? 'Website' : (project.type === 'video' ? 'Video' : 'Image')}
                          </div>
                          <div className="absolute inset-0 bg-gradient-to-t from-[#00C2FF]/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
                        </div>

                        <div className="p-4 relative">
                          <div className="absolute top-0 left-4 right-4 h-px bg-gradient-to-r from-transparent via-[#00C2FF]/30 to-transparent"></div>
                          <h3 className="text-[#FFFFFF] group-hover:text-[#00C2FF] transition-colors duration-300 pt-1">
                            {project.name}
                          </h3>
                        </div>
                      </motion.a>
                    ))}
                  </div>
                </motion.div>
              </AnimatePresence>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}