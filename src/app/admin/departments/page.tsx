'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  Building,
  Plus,
  ArrowLeft,
  X,
  GraduationCap,
  Users,
} from 'lucide-react';
import Navbar from '@/components/Navbar';
import Sidebar from '@/components/Sidebar';

export default function AdminDepartmentsPage() {
  const [currentUser, setCurrentUser] = useState<any>(null);
  const [departments, setDepartments] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // New dept modal
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [code, setCode] = useState('');
  const [name, setName] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const router = useRouter();

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [uRes, dRes] = await Promise.all([
        fetch('/api/auth/me'),
        fetch('/api/admin/departments'),
      ]);

      if (uRes.ok) {
        const uData = await uRes.json();
        setCurrentUser(uData.user);
        if (uData.user?.role !== 'SUPER_ADMIN') {
          router.push('/login');
          return;
        }
      }

      if (dRes.ok) {
        const data = await dRes.json();
        setDepartments(data.departments || []);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateDept = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setSubmitting(true);
      const res = await fetch('/api/admin/departments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code: code.trim(), name: name.trim() }),
      });

      if (res.ok) {
        setIsModalOpen(false);
        setCode('');
        setName('');
        fetchData();
      } else {
        alert('Failed to create department');
      }
    } catch (err) {
      alert('Error creating department');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#FAF8F5] flex flex-col">
      <Navbar user={currentUser} />

      <div className="flex-1 flex max-w-7xl w-full mx-auto">
        <Sidebar user={currentUser} />

        <main className="flex-1 p-4 sm:p-8 space-y-8 overflow-y-auto">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
            <div>
              <Link
                href="/admin"
                className="inline-flex items-center gap-1.5 text-xs font-bold text-[#4A151B] hover:text-[#C5A059] transition mb-2"
              >
                <ArrowLeft className="w-4 h-4" /> Back to Admin Console
              </Link>
              <h1 className="text-xl sm:text-2xl font-serif font-black text-[#4A151B]">
                Academic Departments & Faculties
              </h1>
              <p className="text-xs text-[#6B5E51]">
                Configure university schools, disciplines and academic divisions
              </p>
            </div>

            <button
              onClick={() => setIsModalOpen(true)}
              className="px-5 py-2.5 bg-[#4A151B] hover:bg-[#360E13] text-white rounded-xl text-xs font-bold shadow transition flex items-center gap-2"
            >
              <Plus className="w-4 h-4 text-[#D4AF37]" />
              Add Department
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {departments.map((dept) => (
              <div
                key={dept.id}
                className="bg-white p-6 rounded-2xl border-2 border-[#EBE0CD] shadow-sm hover:border-[#C5A059] transition space-y-4"
              >
                <div className="flex items-center justify-between">
                  <span className="px-3 py-1 bg-[#FAF6F0] border border-[#DEC48E] text-[#4A151B] font-mono text-xs font-bold rounded-lg">
                    {dept.code}
                  </span>
                  <span className="text-xs text-[#8C7E6F] font-semibold">
                    {dept.students?.length || 0} Students
                  </span>
                </div>

                <h3 className="text-base font-serif font-bold text-[#4A151B]">
                  {dept.name}
                </h3>

                <div className="pt-3 border-t border-[#F5EFE4] text-xs text-[#6B5E51] space-y-1">
                  <p>Faculty & Mentors: <strong>{dept.faculty?.length || 0}</strong></p>
                  <p>Courses / Programmes: <strong>{dept.courses?.length || 0}</strong></p>
                </div>
              </div>
            ))}
          </div>

          {/* Modal */}
          {isModalOpen && (
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in">
              <div className="bg-white w-full max-w-md rounded-2xl shadow-2xl border-4 border-[#C5A059] p-6 space-y-4">
                <div className="flex items-center justify-between border-b border-[#F5EFE4] pb-3">
                  <h3 className="font-serif font-bold text-[#4A151B]">Add New Department</h3>
                  <button onClick={() => setIsModalOpen(false)}>
                    <X className="w-5 h-5 text-gray-400" />
                  </button>
                </div>

                <form onSubmit={handleCreateDept} className="space-y-4">
                  <div>
                    <label className="text-xs font-bold text-[#4A151B] block mb-1">
                      Department Code (e.g. CSE, ECE, MECH, AIDS)
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="CSE"
                      value={code}
                      onChange={(e) => setCode(e.target.value)}
                      className="w-full px-3 py-2 text-xs border border-[#DEC48E] rounded-xl font-mono uppercase"
                    />
                  </div>

                  <div>
                    <label className="text-xs font-bold text-[#4A151B] block mb-1">
                      Full Department Name
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Artificial Intelligence & Data Science"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className="w-full px-3 py-2 text-xs border border-[#DEC48E] rounded-xl"
                    />
                  </div>

                  <div className="flex justify-end gap-2 pt-2">
                    <button
                      type="button"
                      onClick={() => setIsModalOpen(false)}
                      className="px-4 py-2 border rounded-xl text-xs font-bold text-[#4A151B]"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={submitting}
                      className="px-5 py-2 bg-[#4A151B] text-white rounded-xl text-xs font-bold shadow"
                    >
                      {submitting ? 'Creating...' : 'Create Department'}
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}

