import React, { useMemo, useState } from 'react';
import { ArrowRight } from 'lucide-react';
import type { ProjectItem, QuotePrefill } from '../types/store.ts';
import { SafeImage } from './SafeImage.tsx';

interface ProjectsPageProps {
  projects: ProjectItem[];
  onNavigate: (path: string) => void;
  onRequestQuote: (prefill: QuotePrefill) => void;
}

const APPLICATION_FILTERS = [
  'All',
  'Modern Kitchens',
  'Luxury Wardrobes',
  'Bedroom Furniture',
  'Office Interiors',
  'Wooden Doors',
  'Living Room Furniture',
  'Commercial Interiors',
  'Custom Woodworking',
];

export function ProjectsPage({
  projects,
  onNavigate,
  onRequestQuote,
}: ProjectsPageProps) {
  const [selectedCategory, setSelectedCategory] = useState('All');

  const filtered = useMemo(() => {
    if (selectedCategory === 'All') return projects;
    return projects.filter((p) => p.applicationCategory === selectedCategory);
  }, [projects, selectedCategory]);

  return (
    <div className="max-w-[1280px] mx-auto px-5 sm:px-8 py-12">
      <nav aria-label="Breadcrumb" className="text-xs text-[#7A6A58] mb-4">
        <button type="button" onClick={() => onNavigate('/')} className="hover:text-[#1C1B18]">
          Home
        </button>
        <span className="mx-2">/</span>
        <span className="text-[#1C1B18] font-medium">Project Gallery</span>
      </nav>

      <div className="pb-8 border-b border-[#E2D9CC]">
        <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#1C1B18]">
          Project Gallery &amp; Architectural Inspiration
        </h1>
        <p className="mt-2 text-sm text-[#574E45] max-w-2xl">
          Explore how marine plywood, HDHMR, block boards, seasoned timber, and architectural veneers come together across kitchens, wardrobes, offices, and custom millwork. Illustrative showcase items can be replaced with your completed installations in the Admin Dashboard.
        </p>
      </div>

      {/* Application Filter Tabs */}
      <div className="mt-6 flex flex-wrap gap-1.5 p-1 bg-[#EFE9DF] rounded-lg">
        {APPLICATION_FILTERS.map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setSelectedCategory(cat)}
            className={`px-3.5 py-2 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
              selectedCategory === cat
                ? 'bg-white text-[#1C1B18] shadow-sm'
                : 'text-[#574E45] hover:text-[#1C1B18]'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <div className="mt-8 bg-white rounded-lg border border-[#E2D9CC] p-12 text-center">
          <h2 className="font-display text-xl font-semibold text-[#1C1B18]">
            No projects listed under {selectedCategory} yet
          </h2>
          <p className="mt-2 text-sm text-[#574E45] max-w-md mx-auto">
            Browse all showcased applications or ask our team for material samples suited to {selectedCategory.toLowerCase()}.
          </p>
          <div className="mt-6 flex justify-center gap-3">
            <button
              type="button"
              onClick={() => setSelectedCategory('All')}
              className="px-5 py-2.5 text-sm font-medium bg-[#1F4D36] text-white rounded-md"
            >
              Show All Projects
            </button>
            <button
              type="button"
              onClick={() =>
                onRequestQuote({
                  inquiryType: 'quote',
                  projectType: selectedCategory,
                })
              }
              className="px-5 py-2.5 text-sm font-medium border border-[#E2D9CC] bg-[#FAF8F5] text-[#1C1B18] rounded-md"
            >
              Request Material Samples
            </button>
          </div>
        </div>
      ) : (
        <div className="mt-8 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
          {filtered.map((project) => (
            <article
              key={project.id}
              className="bg-white rounded-lg border border-[#E2D9CC] overflow-hidden flex flex-col"
            >
              <div className="aspect-[4/3] bg-[#EFE9DF] overflow-hidden">
                <SafeImage
                  src={project.imageUrl}
                  alt={project.title}
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="p-6 flex-1 flex flex-col">
                <p className="text-xs text-[#7A6A58]">
                  {project.applicationCategory}
                  {project.locationLabel ? ` · ${project.locationLabel}` : ''}
                </p>
                <h2 className="mt-1.5 font-display text-xl font-semibold text-[#1C1B18]">
                  {project.title}
                </h2>
                <p className="mt-2.5 text-sm text-[#574E45] leading-relaxed">
                  {project.description}
                </p>

                <div className="mt-4 pt-4 border-t border-[#EFE9DF] space-y-2 text-xs text-[#4D443C] flex-1">
                  <p className="font-semibold text-[#1C1B18]">Materials Used:</p>
                  <ul className="space-y-1">
                    {project.materialsUsed.map((mat) => (
                      <li key={mat}>· {mat}</li>
                    ))}
                  </ul>
                  <p className="pt-1 text-[#7A6A58]">
                    Categories: {project.productCategories.join(' / ')}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() =>
                    onRequestQuote({
                      inquiryType: 'quote',
                      projectType: project.applicationCategory,
                      requirements: `Requesting quote for materials from "${project.title}": ${project.materialsUsed.join(', ')}.`,
                    })
                  }
                  className="mt-5 pt-3 border-t border-[#EFE9DF] inline-flex items-center justify-between w-full text-sm font-medium text-[#1F4D36] hover:text-[#163A28]"
                >
                  <span>Inquire for Similar Project</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
