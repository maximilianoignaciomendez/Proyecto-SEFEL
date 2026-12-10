import React from 'react';
import { Link } from 'react-router-dom';
import { MapPin, ArrowRight } from 'lucide-react';
import { Project } from '../types';

interface ProjectCardProps {
  project: Project;
}

export const ProjectCard: React.FC<ProjectCardProps> = ({ project }) => {
  return (
    <div className="bg-white rounded border border-gray-200 overflow-hidden flex flex-col text-[#0D1B17] shadow-sm hover:shadow-md transition-shadow">
      <div className="relative h-48 overflow-hidden">
        <img
          src={project.image}
          alt={project.title}
          className="w-full h-full object-cover"
        />
        <span className="absolute top-3 left-3 bg-[#0D1B17]/90 text-white text-[10px] font-medium px-2.5 py-1 rounded">
          {project.category}
        </span>
      </div>

      <div className="p-5 flex-1 flex flex-col">
        <div className="flex items-center justify-between text-[11px] text-gray-500 mb-2">
          <span className="flex items-center gap-1">
            <MapPin className="w-3 h-3 text-[#F59E0B]" />
            {project.location}
          </span>
          <span className="font-bold text-emerald-700">{project.progress}%</span>
        </div>

        <h3 className="font-bold text-base text-[#0D1B17] mb-1.5 leading-snug">
          {project.title}
        </h3>

        <p className="text-xs text-gray-600 leading-relaxed mb-4 flex-1">
          {project.description}
        </p>

        <div className="w-full h-1.5 bg-gray-100 rounded-full overflow-hidden mb-4">
          <div
            className="h-full bg-[#15803D] rounded-full transition-all duration-300"
            style={{ width: `${project.progress}%` }}
          />
        </div>

        <div className="pt-3 border-t border-gray-100 flex items-center justify-between text-[11px]">
          <span className="flex items-center gap-1.5 text-gray-600">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-600" />
            {project.status}
          </span>

          <Link
            to={`/proyectos/${project.id}`}
            className="font-semibold text-[#0D1B17] hover:text-[#F59E0B] inline-flex items-center gap-1 transition-colors"
          >
            <span>Ver proyecto</span>
            <ArrowRight className="w-3 h-3" />
          </Link>
        </div>
      </div>
    </div>
  );
};