import React, { useState } from 'react';
import {
  Award,
  Crown,
  Flame,
  Medal,
  Sparkles,
  Star,
  Trophy,
  Users,
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { AppData, CompetencyKey, Student } from '../types';
import { COMPETENCIES } from '../data/competencies';

interface LeaderboardProps {
  appData: AppData;
  onOpenStudentProfile: (student: Student) => void;
  isAr: boolean;
}

export const Leaderboard: React.FC<LeaderboardProps> = ({
  appData,
  onOpenStudentProfile,
  isAr,
}) => {
  const currentTeacher = appData.teachers.find(t => t.id === appData.currentTeacherId);

  const teacherClasses = React.useMemo(() => {
    if (currentTeacher?.role === 'supervisor') return appData.classes;
    const filtered = appData.classes.filter(c => c.teacherId === currentTeacher?.id);
    return filtered.length > 0 ? filtered : appData.classes;
  }, [appData.classes, currentTeacher]);

  const teacherClassIds = React.useMemo(() => teacherClasses.map(c => c.id), [teacherClasses]);

  const [selectedClassId, setSelectedClassId] = useState<string>('all');
  const [tab, setTab] = useState<'teams' | 'students'>('teams');
  const [timeframe, setTimeframe] = useState<'all' | 'week' | 'month'>('all');

  const triggerCelebration = () => {
    try {
      confetti({
        particleCount: 100,
        spread: 70,
        origin: { y: 0.6 },
      });
    } catch {
      // Fallback
    }
  };

  // Filter students based on teacher and class
  const classStudents = appData.students.filter(s => {
    const isTeacherClass = currentTeacher?.role === 'supervisor' || teacherClassIds.includes(s.classId);
    if (!isTeacherClass) return false;
    return selectedClassId === 'all' || s.classId === selectedClassId;
  });

  // Compute Student Rankings
  const sortedStudents = [...classStudents].sort((a, b) => b.points.total - a.points.total);

  // Compute Team Rankings
  const relevantTeams = appData.teams.filter(t => {
    const isTeacherClass = currentTeacher?.role === 'supervisor' || teacherClassIds.includes(t.classId);
    if (!isTeacherClass) return false;
    return selectedClassId === 'all' || t.classId === selectedClassId;
  });

  const teamRankings = relevantTeams.map(team => {
    const members = appData.students.filter(s => s.teamId === team.id);
    const totalPoints = members.reduce((sum, s) => sum + s.points.total, 0);
    const avgPoints = members.length > 0 ? (totalPoints / members.length).toFixed(1) : '0';
    const totalK = members.reduce((sum, s) => sum + s.points.K, 0);
    const totalA = members.reduce((sum, s) => sum + s.points.A, 0);
    const totalF = members.reduce((sum, s) => sum + s.points.F, 0);
    const totalO = members.reduce((sum, s) => sum + s.points.O, 0);

    return {
      ...team,
      membersCount: members.length,
      totalPoints,
      avgPoints,
      totalK,
      totalA,
      totalF,
      totalO,
    };
  }).sort((a, b) => b.totalPoints - a.totalPoints);

  const top1Team = teamRankings[0];
  const top2Team = teamRankings[1];
  const top3Team = teamRankings[2];

  return (
    <div className="space-y-6">
      
      {/* 1. Header & Controls */}
      <div className="bg-gradient-to-r from-amber-500 via-yellow-500 to-amber-600 rounded-3xl p-6 text-slate-950 shadow-md relative overflow-hidden">
        <div className="relative z-10 flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-2xl bg-white/30 backdrop-blur-md flex items-center justify-center text-3xl shadow-md">
              🏆
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-2xl font-black">
                  {isAr ? 'لوحة الصدارة وأبطال كفو' : 'KAFO Champions Leaderboard'}
                </h2>
                <span className="px-2.5 py-0.5 bg-black/15 font-bold text-xs rounded-full">
                  {isAr ? 'تنافس قيادي إيجابي' : 'Positive Gamification'}
                </span>
              </div>
              <p className="text-xs font-semibold text-slate-900/80 mt-0.5">
                {isAr
                  ? 'رصد ترتيب الفرق والطلاب الأكثر تفاعلاً وحصداً لنقاط الكفاءات الأربع (K, A, F, O)'
                  : 'Real-time ranking of top competitive teams and outstanding leadership students'}
              </p>
            </div>
          </div>

          {/* Celebration Button */}
          <button
            onClick={triggerCelebration}
            className="px-4 py-2 bg-slate-950 text-white hover:bg-slate-900 rounded-2xl font-bold text-xs flex items-center gap-2 shadow-lg transition-transform active:scale-95 cursor-pointer"
          >
            <Sparkles className="w-4 h-4 text-amber-400" />
            <span>{isAr ? 'احتفال بالأبطال 🎉' : 'Celebrate Champions 🎉'}</span>
          </button>
        </div>
      </div>

      {/* 2. Filters & View Switcher Bar */}
      <div className="bg-white rounded-2xl p-4 border border-slate-200 shadow-xs flex flex-col sm:flex-row items-center justify-between gap-4">
        
        {/* Main Tab Switch: Teams vs Students */}
        <div className="flex items-center bg-slate-100 p-1 rounded-xl border border-slate-200 w-full sm:w-auto">
          <button
            onClick={() => setTab('teams')}
            className={`flex-1 sm:flex-initial px-5 py-2 rounded-lg text-xs font-black flex items-center justify-center gap-2 transition-all cursor-pointer ${
              tab === 'teams'
                ? 'bg-white text-blue-700 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Users className="w-4 h-4" />
            <span>{isAr ? 'صدارة الفرق التنافسية' : 'Teams Leaderboard'}</span>
          </button>
          <button
            onClick={() => setTab('students')}
            className={`flex-1 sm:flex-initial px-5 py-2 rounded-lg text-xs font-black flex items-center justify-center gap-2 transition-all cursor-pointer ${
              tab === 'students'
                ? 'bg-white text-blue-700 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Trophy className="w-4 h-4" />
            <span>{isAr ? 'صدارة الطلاب المتميزين' : 'Students Leaderboard'}</span>
          </button>
        </div>

        {/* Class Filter */}
        <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
          <label className="text-xs font-bold text-slate-600 whitespace-nowrap">
            {isAr ? 'الصف:' : 'Class:'}
          </label>
          <select
            value={selectedClassId}
            onChange={(e) => setSelectedClassId(e.target.value)}
            className="bg-slate-50 border border-slate-300 rounded-xl px-3 py-1.5 text-xs font-bold text-slate-800 focus:ring-2 focus:ring-blue-500 cursor-pointer"
          >
            <option value="all">{isAr ? 'جميع صفوف المعلم' : 'All My Classes'}</option>
            {teacherClasses.map(c => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </div>

      </div>

      {/* 3. TEAMS LEADERBOARD & PODIUM */}
      {tab === 'teams' && (
        <div className="space-y-6">
          
          {/* Podium Top 3 Visual Display */}
          {teamRankings.length >= 2 && (
            <div className="bg-gradient-to-b from-slate-900 to-slate-950 rounded-3xl p-6 text-white shadow-xl border border-slate-800">
              <div className="text-center mb-6">
                <span className="px-3 py-1 bg-white/10 rounded-full text-xs font-bold text-amber-300 border border-white/10">
                  {isAr ? '✨ منصة التتويج للفرق القيادية' : '✨ Leadership Teams Podium'}
                </span>
              </div>

              <div className="grid grid-cols-3 gap-3 sm:gap-6 items-end max-w-2xl mx-auto pt-4">
                
                {/* 2nd Place (Silver) */}
                {top2Team && (
                  <div className="flex flex-col items-center">
                    <div className="w-12 h-12 sm:w-16 sm:h-16 rounded-2xl bg-slate-800 border-2 border-slate-400 flex items-center justify-center text-xl sm:text-2xl shadow-lg relative">
                      🥈
                      <span className="absolute -top-2 px-1.5 py-0.2 bg-slate-300 text-slate-950 font-black text-[10px] rounded-full">
                        2
                      </span>
                    </div>
                    <div className="text-center mt-2">
                      <h4 className="font-bold text-xs sm:text-sm truncate max-w-[100px] sm:max-w-none">
                        {top2Team.name}
                      </h4>
                      <div className="text-amber-400 font-black text-sm sm:text-base mt-0.5">
                        {top2Team.totalPoints} {isAr ? 'نقطة' : 'pts'}
                      </div>
                    </div>
                    <div className="w-full bg-slate-800/80 rounded-t-2xl h-24 sm:h-32 mt-3 border-t-4 border-slate-400 flex items-center justify-center font-black text-slate-400 text-lg">
                      2nd
                    </div>
                  </div>
                )}

                {/* 1st Place (Gold) */}
                {top1Team && (
                  <div className="flex flex-col items-center -translate-y-4">
                    <Crown className="w-6 h-6 text-amber-400 animate-bounce mb-1" />
                    <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl bg-amber-500/20 border-2 border-amber-400 flex items-center justify-center text-2xl sm:text-3xl shadow-xl shadow-amber-500/20 relative">
                      👑
                      <span className="absolute -top-2.5 px-2 py-0.5 bg-amber-400 text-slate-950 font-black text-[11px] rounded-full shadow-md">
                        1
                      </span>
                    </div>
                    <div className="text-center mt-2">
                      <h4 className="font-black text-sm sm:text-base text-amber-300 truncate max-w-[110px] sm:max-w-none">
                        {top1Team.name}
                      </h4>
                      <div className="text-amber-300 font-black text-base sm:text-lg mt-0.5">
                        {top1Team.totalPoints} {isAr ? 'نقطة' : 'pts'}
                      </div>
                    </div>
                    <div className="w-full bg-amber-500/20 rounded-t-2xl h-32 sm:h-44 mt-3 border-t-4 border-amber-400 flex items-center justify-center font-black text-amber-300 text-2xl shadow-inner">
                      1st
                    </div>
                  </div>
                )}

                {/* 3rd Place (Bronze) */}
                {top3Team && (
                  <div className="flex flex-col items-center">
                    <div className="w-12 h-12 sm:w-16 sm:h-16 rounded-2xl bg-slate-800 border-2 border-amber-700 flex items-center justify-center text-xl sm:text-2xl shadow-lg relative">
                      🥉
                      <span className="absolute -top-2 px-1.5 py-0.2 bg-amber-700 text-white font-black text-[10px] rounded-full">
                        3
                      </span>
                    </div>
                    <div className="text-center mt-2">
                      <h4 className="font-bold text-xs sm:text-sm truncate max-w-[100px] sm:max-w-none">
                        {top3Team.name}
                      </h4>
                      <div className="text-amber-400 font-black text-sm sm:text-base mt-0.5">
                        {top3Team.totalPoints} {isAr ? 'نقطة' : 'pts'}
                      </div>
                    </div>
                    <div className="w-full bg-slate-800/80 rounded-t-2xl h-16 sm:h-24 mt-3 border-t-4 border-amber-700 flex items-center justify-center font-black text-amber-700 text-lg">
                      3rd
                    </div>
                  </div>
                )}

              </div>
            </div>
          )}

          {/* Full Teams Table */}
          <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-xs">
            <div className="p-4 border-b border-slate-100 flex items-center justify-between">
              <h3 className="font-black text-sm text-slate-900">
                {isAr ? 'الترتيب العام للفرق وتوزيع الكفاءات' : 'Complete Team Rankings & Competency Distribution'}
              </h3>
              <span className="text-xs text-slate-500 font-bold">
                {teamRankings.length} {isAr ? 'فرق مسجلة' : 'Teams'}
              </span>
            </div>

            <div className="divide-y divide-slate-100">
              {teamRankings.map((team, index) => {
                const rank = index + 1;
                return (
                  <div
                    key={team.id}
                    className="p-4 hover:bg-slate-50/70 transition-colors flex flex-col md:flex-row md:items-center justify-between gap-4"
                  >
                    {/* Rank & Team Name */}
                    <div className="flex items-center gap-3.5">
                      <div
                        className={`w-9 h-9 rounded-xl font-black text-sm flex items-center justify-center shadow-xs ${
                          rank === 1
                            ? 'bg-amber-400 text-slate-950 ring-2 ring-amber-300'
                            : rank === 2
                            ? 'bg-slate-300 text-slate-950'
                            : rank === 3
                            ? 'bg-amber-700 text-white'
                            : 'bg-slate-100 text-slate-600'
                        }`}
                      >
                        #{rank}
                      </div>

                      <div>
                        <div className="flex items-center gap-2">
                          <span className="w-3 h-3 rounded-full" style={{ backgroundColor: team.color }} />
                          <h4 className="font-black text-base text-slate-900">{team.name}</h4>
                          <span className="text-xs text-slate-500 font-medium">
                            ({team.membersCount} {isAr ? 'طلاب' : 'students'})
                          </span>
                        </div>
                        {team.mottoAr && (
                          <p className="text-xs text-slate-500 italic mt-0.5">
                            "{team.mottoAr}"
                          </p>
                        )}
                      </div>
                    </div>

                    {/* Competencies Breakdown Pills */}
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="px-2.5 py-1 bg-blue-50 text-blue-700 border border-blue-200 rounded-lg text-xs font-bold">
                        K: {team.totalK}
                      </span>
                      <span className="px-2.5 py-1 bg-emerald-50 text-emerald-700 border border-emerald-200 rounded-lg text-xs font-bold">
                        A: {team.totalA}
                      </span>
                      <span className="px-2.5 py-1 bg-amber-50 text-amber-700 border border-amber-200 rounded-lg text-xs font-bold">
                        F: {team.totalF}
                      </span>
                      <span className="px-2.5 py-1 bg-purple-50 text-purple-700 border border-purple-200 rounded-lg text-xs font-bold">
                        O: {team.totalO}
                      </span>

                      {/* Total Points Big */}
                      <div className="bg-slate-900 text-white px-4 py-1.5 rounded-xl font-black text-sm shadow-xs ml-2 rtl:ml-0 rtl:mr-2">
                        {team.totalPoints} {isAr ? 'نقطة' : 'pts'}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

        </div>
      )}

      {/* 4. STUDENTS LEADERBOARD (أبطال كفو) */}
      {tab === 'students' && (
        <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-xs">
          <div className="p-4 border-b border-slate-100 flex items-center justify-between">
            <h3 className="font-black text-sm text-slate-900">
              {isAr ? 'ترتيب الطلاب الأكثر حواساً للشارات والنقاط القيادية' : 'Top Students by Leadership Points'}
            </h3>
            <span className="text-xs text-slate-500 font-bold">
              {sortedStudents.length} {isAr ? 'طالب' : 'Students'}
            </span>
          </div>

          <div className="divide-y divide-slate-100">
            {sortedStudents.map((student, index) => {
              const rank = index + 1;
              const team = appData.teams.find(t => t.id === student.teamId);
              const cl = appData.classes.find(c => c.id === student.classId);

              return (
                <div
                  key={student.id}
                  onClick={() => onOpenStudentProfile(student)}
                  className="p-4 hover:bg-slate-50 transition-colors flex flex-col sm:flex-row sm:items-center justify-between gap-3 cursor-pointer group"
                >
                  <div className="flex items-center gap-3">
                    <div
                      className={`w-8 h-8 rounded-xl font-black text-xs flex items-center justify-center ${
                        rank === 1
                          ? 'bg-amber-400 text-slate-950 font-black shadow-xs'
                          : rank === 2
                          ? 'bg-slate-300 text-slate-950'
                          : rank === 3
                          ? 'bg-amber-700 text-white'
                          : 'bg-slate-100 text-slate-600'
                      }`}
                    >
                      #{rank}
                    </div>

                    <div className="w-10 h-10 rounded-xl bg-blue-50 border border-blue-200 text-blue-700 font-black flex items-center justify-center text-sm group-hover:bg-blue-600 group-hover:text-white transition-colors">
                      {student.name.charAt(0)}
                    </div>

                    <div>
                      <div className="flex items-center gap-2">
                        <h4 className="font-bold text-sm text-slate-900 group-hover:text-blue-600 transition-colors">
                          {student.name}
                        </h4>
                        {team && (
                          <span
                            className="px-2 py-0.2 rounded-md text-[10px] font-bold text-slate-700 border"
                            style={{ backgroundColor: `${team.color}15`, borderColor: `${team.color}40` }}
                          >
                            {team.name}
                          </span>
                        )}
                      </div>
                      <div className="text-xs text-slate-400">
                        {cl?.name || 'الصف'} • {student.studentIdNumber || student.id}
                      </div>
                    </div>
                  </div>

                  {/* Competencies Preview & Score */}
                  <div className="flex items-center gap-2 justify-end">
                    <div className="hidden md:flex items-center gap-1.5 text-xs font-semibold text-slate-600">
                      <span className="text-blue-600">K:{student.points.K}</span>
                      <span>•</span>
                      <span className="text-emerald-600">A:{student.points.A}</span>
                      <span>•</span>
                      <span className="text-amber-600">F:{student.points.F}</span>
                      <span>•</span>
                      <span className="text-purple-600">O:{student.points.O}</span>
                    </div>

                    <div className="bg-amber-50 border border-amber-200 text-amber-900 px-3.5 py-1.5 rounded-xl font-black text-sm">
                      {student.points.total} {isAr ? 'نقطة' : 'pts'}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

    </div>
  );
};
