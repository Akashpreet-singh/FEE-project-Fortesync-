/* gpa.js - Logic for Semester-wise GPA/CGPA Calculator */

document.addEventListener('DOMContentLoaded', () => {
    const semesterList = document.getElementById('semester-list');
    const addSemesterBtn = document.getElementById('add-semester-btn');
    const finalCgpaEl = document.getElementById('final-cgpa');
    const totalCreditsOverallEl = document.getElementById('total-credits-overall');
    const totalPointsOverallEl = document.getElementById('total-points-overall');
    const cgpaMessage = document.getElementById('cgpa-message');
    const clearGpaBtn = document.getElementById('clear-gpa-btn');

    if (!semesterList) return;

    // Default grade scale
    const gradeScale = {
        'A+': 4.0, 'A': 4.0, 'A-': 3.7,
        'B+': 3.3, 'B': 3.0, 'B-': 2.7,
        'C+': 2.3, 'C': 2.0, 'C-': 1.7,
        'D+': 1.3, 'D': 1.0, 'F': 0.0
    };

    let semesterCount = 0;

    const generateGradeOptions = (selectedGrade) => {
        let optionsHtml = '<option value="">Select</option>';
        for (const [g, val] of Object.entries(gradeScale)) {
            optionsHtml += `<option value="${g}" ${selectedGrade === g ? 'selected' : ''}>${g}</option>`;
        }
        return optionsHtml;
    };

    const saveAllData = () => {
        const semesters = document.querySelectorAll('.semester-card');
        const dataToSave = [];

        semesters.forEach(sem => {
            const name = sem.querySelector('.semester-name-input').value || 'Unnamed Semester';
            const courseRows = sem.querySelectorAll('.course-row');
            const courses = [];
            
            courseRows.forEach(row => {
                const cname = row.querySelector('.course-name-input').value;
                const tag = row.querySelector('.course-tag-input') ? row.querySelector('.course-tag-input').value : '';
                const credits = row.querySelector('.course-credits-input').value;
                const grade = row.querySelector('.course-grade-input').value;
                if (cname || credits || grade) {
                    courses.push({ name: cname, tag, credits, grade });
                }
            });
            
            dataToSave.push({ name, courses });
        });

        localStorage.setItem('forteSyncCGPA', JSON.stringify(dataToSave));
    };

    const renderCourseRow = (container, courseName = '', tag = '', credits = '', grade = '') => {
        const row = document.createElement('div');
        row.className = 'course-row';
        row.style.cssText = 'display: grid; grid-template-columns: 2.5fr 1fr 1fr 80px; gap: 12px; align-items: center; transition: opacity 0.2s; position: relative;';
        
        row.innerHTML = `
            <div style="display:flex; flex-direction:column; gap:6px;">
                <input type="text" class="course-name-input" placeholder="e.g. Data Structures" value="${courseName}" style="padding: 10px; border-radius: 8px; border: 1px solid var(--border-color); background: var(--bg-app); color: var(--text-primary); font-family: inherit;">
                <input type="text" class="course-tag-input" placeholder="Tag: Core, Elective..." value="${tag}" style="padding: 6px 10px; font-size: 11px; border-radius: 6px; border: 1px dashed var(--border-color); background: transparent; color: var(--text-muted); font-family: inherit;">
            </div>
            <input type="number" class="course-credits-input" placeholder="Credits" value="${credits}" min="1" step="0.5" style="padding: 10px; border-radius: 8px; border: 1px solid var(--border-color); background: var(--bg-app); color: var(--text-primary); font-family: inherit;">
            <select class="course-grade-input" style="padding: 10px; border-radius: 8px; border: 1px solid var(--border-color); background: var(--bg-app); color: var(--text-primary); font-family: inherit; cursor: pointer;">
                ${generateGradeOptions(grade)}
            </select>
            <div class="row-actions" style="display:flex; gap:4px; opacity: 0.3; transition: opacity 0.3s;">
                <button class="save-course-btn" title="Save Course" style="background: none; border: none; color: var(--accent-purple); cursor: pointer; font-size: 16px; padding: 8px; transition: color 0.2s;"><i class="fa-regular fa-bookmark"></i></button>
                <button class="delete-course-btn" title="Remove Course" style="background: none; border: none; color: var(--text-muted); cursor: pointer; font-size: 16px; padding: 8px; transition: color 0.2s;"><i class="fa-solid fa-trash-can"></i></button>
            </div>
        `;

        row.addEventListener('mouseenter', () => row.querySelector('.row-actions').style.opacity = '1');
        row.addEventListener('mouseleave', () => row.querySelector('.row-actions').style.opacity = '0.3');

        const inputs = row.querySelectorAll('input, select');
        inputs.forEach(input => input.addEventListener('input', calculateCGPA));
        
        row.querySelector('.save-course-btn').addEventListener('click', function() {
            saveAllData();
            this.innerHTML = '<i class="fa-solid fa-bookmark"></i>';
            if(window.addXP) window.addXP(2, "Saved Course");
            setTimeout(() => { this.innerHTML = '<i class="fa-regular fa-bookmark"></i>'; }, 1500);
        });

        row.querySelector('.delete-course-btn').addEventListener('click', () => {
            row.style.opacity = '0';
            setTimeout(() => {
                row.remove();
                calculateCGPA();
            }, 200);
        });

        container.appendChild(row);
    };

    const renderSemester = (name = null, courses = []) => {
        semesterCount++;
        const currentSemCount = semesterCount;
        const semName = name || `Semester ${currentSemCount}`;
        
        const semCard = document.createElement('div');
        semCard.className = 'card semester-card';
        semCard.style.overflow = 'visible'; // important for dropdown
        semCard.innerHTML = `
            <div class="widget-header" style="margin-bottom: 20px;">
                <div class="widget-title" style="display:flex; align-items:center; gap:8px;">
                    <i class="fa-solid fa-graduation-cap" style="color:var(--accent-purple);"></i> 
                    <input type="text" class="semester-name-input" value="${semName}" style="background:transparent; border:none; font-size:16px; font-weight:600; color:var(--text-primary); width:200px; font-family:inherit;">
                </div>
                <div style="display:flex; align-items:center; gap: 16px;">
                    <span class="semester-gpa-display" style="font-weight:700; color:var(--accent-blue);">SGPA: 0.00</span>
                    <div class="semester-options" style="position:relative;">
                        <button class="icon-btn-small sem-options-btn" title="Semester Options" style="cursor:pointer; background:none; border:none; color:var(--text-muted);"><i class="fa-solid fa-ellipsis-vertical" style="font-size:18px;"></i></button>
                        <div class="sem-options-menu" style="display:none; position:absolute; right:0; top:120%; background:var(--bg-card); border:1px solid var(--border-color); border-radius:8px; padding:8px; z-index:100; box-shadow:0 4px 12px rgba(0,0,0,0.2); min-width:140px; flex-direction:column; gap:4px;">
                            <button class="sem-opt-save" style="text-align:left; background:none; border:none; color:var(--text-primary); padding:8px 12px; cursor:pointer; border-radius:4px; transition:background 0.2s;"><i class="fa-solid fa-floppy-disk" style="width:16px; margin-right:6px;"></i> Save</button>
                            <button class="sem-opt-dup" style="text-align:left; background:none; border:none; color:var(--text-primary); padding:8px 12px; cursor:pointer; border-radius:4px; transition:background 0.2s;"><i class="fa-solid fa-copy" style="width:16px; margin-right:6px;"></i> Duplicate</button>
                            <button class="sem-opt-clear" style="text-align:left; background:none; border:none; color:var(--text-primary); padding:8px 12px; cursor:pointer; border-radius:4px; transition:background 0.2s;"><i class="fa-solid fa-eraser" style="width:16px; margin-right:6px;"></i> Clear</button>
                            <button class="sem-opt-del" style="text-align:left; background:none; border:none; color:var(--accent-red); padding:8px 12px; cursor:pointer; border-radius:4px; transition:background 0.2s;"><i class="fa-solid fa-trash" style="width:16px; margin-right:6px;"></i> Delete</button>
                        </div>
                    </div>
                </div>
            </div>

            <div class="gpa-table-header" style="display: grid; grid-template-columns: 2.5fr 1fr 1fr 80px; gap: 12px; padding-bottom: 12px; border-bottom: 1px solid var(--border-color); margin-bottom: 16px; font-weight: 600; font-size: 13px; color: var(--text-secondary);">
                <div>Course Details</div>
                <div>Credits</div>
                <div>Grade</div>
                <div></div>
            </div>
            
            <div class="course-list" style="display: flex; flex-direction: column; gap: 12px; margin-bottom: 16px;">
            </div>
            
            <button class="add-course-btn" style="padding: 8px 12px; font-size:13px; background:var(--bg-app); border:1px dashed var(--border-color); color:var(--text-secondary); border-radius:8px; cursor:pointer; width:100%; transition:0.2s;">
                <i class="fa-solid fa-plus"></i> Add Course
            </button>
        `;

        const courseContainer = semCard.querySelector('.course-list');
        
        if (courses.length > 0) {
            courses.forEach(c => renderCourseRow(courseContainer, c.name, c.tag || '', c.credits, c.grade));
        } else {
            renderCourseRow(courseContainer);
            renderCourseRow(courseContainer);
            renderCourseRow(courseContainer);
        }

        semCard.querySelector('.add-course-btn').addEventListener('click', () => {
            renderCourseRow(courseContainer);
            calculateCGPA();
        });

        // Semester Options Logic
        const optionsBtn = semCard.querySelector('.sem-options-btn');
        const optionsMenu = semCard.querySelector('.sem-options-menu');
        
        optionsBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            const isVisible = optionsMenu.style.display === 'flex';
            document.querySelectorAll('.sem-options-menu').forEach(m => m.style.display = 'none');
            optionsMenu.style.display = isVisible ? 'none' : 'flex';
        });

        document.addEventListener('click', (e) => {
            if (!semCard.querySelector('.semester-options').contains(e.target)) {
                optionsMenu.style.display = 'none';
            }
        });

        semCard.querySelector('.sem-opt-save').addEventListener('click', (e) => {
            e.stopPropagation();
            saveAllData();
            optionsMenu.style.display = 'none';
            if(window.addXP) window.addXP(10, "Saved Semester");
        });

        semCard.querySelector('.sem-opt-dup').addEventListener('click', (e) => {
            e.stopPropagation();
            optionsMenu.style.display = 'none';
            
            const currentCourses = [];
            semCard.querySelectorAll('.course-row').forEach(row => {
                currentCourses.push({
                    name: row.querySelector('.course-name-input').value,
                    tag: row.querySelector('.course-tag-input').value,
                    credits: row.querySelector('.course-credits-input').value,
                    grade: row.querySelector('.course-grade-input').value
                });
            });
            renderSemester(semCard.querySelector('.semester-name-input').value + ' (Copy)', currentCourses);
        });

        semCard.querySelector('.sem-opt-clear').addEventListener('click', (e) => {
            e.stopPropagation();
            optionsMenu.style.display = 'none';
            semCard.querySelectorAll('.course-row').forEach(row => {
                row.querySelector('.course-name-input').value = '';
                row.querySelector('.course-tag-input').value = '';
                row.querySelector('.course-credits-input').value = '';
                row.querySelector('.course-grade-input').value = '';
            });
            calculateCGPA();
        });

        semCard.querySelector('.sem-opt-del').addEventListener('click', (e) => {
            e.stopPropagation();
            if (confirm("Are you sure you want to delete this entire semester?")) {
                semCard.remove();
                calculateCGPA();
                saveAllData();
            }
        });

        semCard.querySelector('.semester-name-input').addEventListener('input', calculateCGPA);

        semesterList.appendChild(semCard);
        calculateCGPA();
    };

    const calculateCGPA = () => {
        const semesters = document.querySelectorAll('.semester-card');
        let overallCredits = 0;
        let overallPoints = 0;

        semesters.forEach(sem => {
            const rows = sem.querySelectorAll('.course-row');
            let semCredits = 0;
            let semPoints = 0;

            rows.forEach(row => {
                const creditsVal = row.querySelector('.course-credits-input').value;
                const gradeVal = row.querySelector('.course-grade-input').value;

                if (creditsVal && gradeVal && gradeScale[gradeVal] !== undefined) {
                    const credits = parseFloat(creditsVal);
                    const points = gradeScale[gradeVal] * credits;
                    semCredits += credits;
                    semPoints += points;
                }
            });

            // Update Semester GPA
            const sgpaDisplay = sem.querySelector('.semester-gpa-display');
            if (semCredits > 0) {
                sgpaDisplay.innerText = `SGPA: ${(semPoints / semCredits).toFixed(2)}`;
            } else {
                sgpaDisplay.innerText = `SGPA: 0.00`;
            }

            overallCredits += semCredits;
            overallPoints += semPoints;
        });

        // Update Cumulative GPA
        if (overallCredits > 0) {
            const cgpa = overallPoints / overallCredits;
            finalCgpaEl.innerText = cgpa.toFixed(2);
            totalCreditsOverallEl.innerText = overallCredits.toString();
            totalPointsOverallEl.innerText = overallPoints.toFixed(2);
            
            if (cgpa >= 3.8) cgpaMessage.innerText = "Excellent! Keep up the great work! 🎉";
            else if (cgpa >= 3.0) cgpaMessage.innerText = "Good job! Solid performance. 👍";
            else if (cgpa >= 2.0) cgpaMessage.innerText = "You're doing okay, but you can improve! 💪";
            else cgpaMessage.innerText = "Needs improvement. Let's hit the books! 📚";
        } else {
            finalCgpaEl.innerText = "0.00";
            totalCreditsOverallEl.innerText = "0";
            totalPointsOverallEl.innerText = "0.00";
            cgpaMessage.innerText = "Add courses and grades to calculate CGPA";
        }
    };

    // Load saved data
    const loadSavedData = () => {
        const savedData = localStorage.getItem('forteSyncCGPA');
        if (savedData) {
            const semesters = JSON.parse(savedData);
            if (semesters.length > 0) {
                semesters.forEach(sem => renderSemester(sem.name, sem.courses));
                calculateCGPA();
                return;
            }
        }
        // Default rows
        renderSemester("Semester 1");
        calculateCGPA();
    };

    addSemesterBtn.addEventListener('click', () => renderSemester());

    clearGpaBtn.addEventListener('click', () => {
        if (confirm("Are you sure you want to clear all semesters and courses?")) {
            semesterList.innerHTML = '';
            semesterCount = 0;
            renderSemester("Semester 1");
            calculateCGPA();
            localStorage.removeItem('forteSyncCGPA');
            
            if(window.addXP) window.addXP(5, "Cleaned up workspace");
        }
    });

    // Initialize
    loadSavedData();
});
