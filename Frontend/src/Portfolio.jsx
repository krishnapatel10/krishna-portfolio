import React, { useEffect, useRef } from "react";
import { motion } from "framer-motion";
import { Github, Linkedin, Mail } from "lucide-react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

export default function Portfolio() {
    const heroRef = useRef(null);
    const projectsRef = useRef(null);
    const cursorRef = useRef(null);


    useEffect(() => {
        // HERO entrance (one-time)
        gsap.from(heroRef.current, { y: -30, opacity: 0, duration: 0.7, ease: "power3.out" });

        // Scroll reveals (lightweight)
        gsap.utils.toArray("section").forEach((sec) => {
            gsap.fromTo(
                sec,
                { y: 20, opacity: 0 },
                {
                    y: 0,
                    opacity: 1,
                    duration: 0.7,
                    ease: "power3.out",
                    scrollTrigger: { trigger: sec, start: "top 85%", toggleActions: "play none none none" },
                }
            );
        });

        // ---------- Lightweight mouse-parallax for blobs (update CSS vars with rAF) ----------
        let rafID = null;
        let lastMove = { x: 0, y: 0 };
        const handleMove = (e) => {
            lastMove.x = (e.clientX / window.innerWidth) * 2 - 1;
            lastMove.y = (e.clientY / window.innerHeight) * 2 - 1;
            if (!rafID) {
                rafID = requestAnimationFrame(() => {
                    document.documentElement.style.setProperty("--parallax-x", `${lastMove.x * 18}px`);
                    document.documentElement.style.setProperty("--parallax-y", `${lastMove.y * 18}px`);
                    rafID = null;
                });
            }
            // cursor follow using GSAP for smoothing (overwrites previous)
            if (cursorRef.current) {
                gsap.to(cursorRef.current, { x: e.clientX - 12, y: e.clientY - 12, duration: 0.18, ease: "power3.out", overwrite: true });
            }
        };
        window.addEventListener("mousemove", handleMove, { passive: true });

        // ---------- Project cards tilt (pointer events throttled) ----------
        const cards = projectsRef.current?.querySelectorAll(".project-card");
        cards?.forEach((card) => {
            let rafCard = null;
            const handlePointer = (ev) => {
                const rect = card.getBoundingClientRect();
                const x = ev.clientX - rect.left;
                const y = ev.clientY - rect.top;
                const cx = rect.width / 2;
                const cy = rect.height / 2;
                const dx = (x - cx) / cx; // -1 .. 1
                const dy = (y - cy) / cy;
                const tiltX = dy * 6; // reduced intensity for performance
                const tiltY = dx * -6;
                if (!rafCard) {
                    rafCard = requestAnimationFrame(() => {
                        card.style.transform = `perspective(900px) rotateX(${tiltX}deg) rotateY(${tiltY}deg) translateZ(6px)`;
                        rafCard = null;
                    });
                }
            };
            const reset = () => {
                if (rafCard) cancelAnimationFrame(rafCard);
                card.style.transform = "perspective(900px) rotateX(0deg) rotateY(0deg) translateZ(0)";
            };
            card.addEventListener("pointermove", handlePointer, { passive: true });
            card.addEventListener("pointerleave", reset);
            card.addEventListener("pointerenter", () => (card.style.transition = "transform 0.12s ease"));
        });


        // cleanup
        return () => {
            window.removeEventListener("mousemove", handleMove);
            cards?.forEach((card) => {
                card.removeEventListener("pointermove", () => { });
            });
            if (rafID) cancelAnimationFrame(rafID);
        };


        const navLinks = document.querySelectorAll('nav a[href^="#"]');

        const handleClick = (e) => {
            e.preventDefault();
            const targetId = e.currentTarget.getAttribute("href").substring(1);
            const target = document.getElementById(targetId);
            if (target) {
                target.scrollIntoView({ behavior: "smooth", block: "start" });
                ScrollTrigger.refresh(); // refresh GSAP scroll triggers after scroll
            }
        };

        navLinks.forEach(link => link.addEventListener("click", handleClick));

        return () => {
            navLinks.forEach(link => link.removeEventListener("click", handleClick));
        };
    }, []);


    return (
        <div className="min-h-screen w-full bg-gradient-to-b from-gray-950 via-gray-900 to-black text-gray-100 overflow-x-hidden">
            {/* custom cursor (simple DOM element animated by gsap) */}
            <div
                ref={cursorRef}
                className="pointer-events-none fixed z-50 w-6 h-6 rounded-full mix-blend-screen opacity-90"
                style={{
                    left: 0,
                    top: 0,
                    transform: "translate3d(-9999px,-9999px,0)",
                    willChange: "transform",
                    background: "radial-gradient(circle at 30% 30%, rgba(255,255,255,0.95), rgba(255,255,255,0.15), rgba(0,0,0,0))",
                    boxShadow: "0 6px 18px rgba(156, 81, 255, 0.12)",
                }}
            />

            {/* parallax blobs (transforms only -> animated via CSS) */}
            <div
                className="pointer-events-none fixed inset-0 -z-10"
                style={{ transform: "translate3d(var(--parallax-x,0), var(--parallax-y,0), 0)" }}
            >
                <div className="blob absolute -left-40 -top-36 w-80 h-80 rounded-full opacity-30 blur-[40px]" style={{ background: "linear-gradient(135deg,#ff637d,#ff9ec6)" }} />
                <div className="blob absolute -right-56 top-24 w-[480px] h-[480px] rounded-full opacity-24 blur-[36px]" style={{ background: "linear-gradient(135deg,#3dd3ff,#5b8dff)" }} />
                <div className="blob absolute left-1/2 top-[60%] w-72 h-72 rounded-full opacity-18 blur-[36px] transform -translate-x-1/2" style={{ background: "linear-gradient(135deg,#b28cff,#6fb3ff)" }} />
            </div>

            {/* NAV */}
            <nav className="w-full flex justify-between items-center  px-8 py-4 bg-black/30 backdrop-blur-sm border-b border-gray-800 fixed top-0 z-40">
                <a href="#hero">
                    <h1 className="text-3xl cursor-pointer font-semibold bg-clip-text text-transparent bg-gradient-to-r from-rose-300 via-violet-300 to-cyan-300">Portfolio</h1>
                </a>
                <div className="flex gap-6 text-base">
                    <a href="#hero" className="text-gray-300 hover:text-blue-400 transition">Home</a>
                    <a href="#about" className="text-gray-300 hover:text-rose-400 transition">About</a>
                    <a href="#skills" className="text-gray-300 hover:text-emerald-400 transition">Skills</a>
                    <a href="#projects" className="text-gray-300 hover:text-violet-400 transition">Projects</a>
                    <a href="#resume" className="text-gray-300 hover:text-cyan-400 transition">Resume</a>
                    <a href="#contact" className="text-gray-300 hover:text-indigo-400 transition">Contact</a>
                </div>
            </nav>

            {/* HERO */}
            <section ref={heroRef} id="hero" className="relative flex flex-col justify-center items-center text-center py-24 px-6 md:px-12">                <motion.h1 className="text-4xl md:text-6xl font-extrabold mb-3 bg-clip-text text-transparent bg-gradient-to-r from-rose-300 via-violet-300 to-cyan-300">
                Hi, I'm Krishna Patel
            </motion.h1>
                <p className="text-base md:text-lg max-w-3xl text-gray-300">
                    MERN Stack Developer | BBA Graduate | I build fast, modern web apps with clean UI and smooth UX.
                </p>
                <div className="mt-6 flex gap-4">
                    <a href="#projects" className="px-5 py-2 rounded-full bg-gradient-to-r from-rose-500 to-orange-400 text-white font-semibold shadow-md transform hover:-translate-y-1 transition">
                        See Projects
                    </a>
                    <a href="#resume" className="px-5 py-2 rounded-full bg-black/60 border border-gray-700 text-gray-200 font-medium shadow-inner hover:scale-105 transition">
                        View Resume
                    </a>
                </div>
            </section>

            {/* ABOUT */}
            <section
                id="about"
                className="py-16 px-6 md:px-10 max-w-4xl mx-auto"
            >
                <div
                    className="
      p-8 md:p-10 rounded-2xl 
        bg-gradient-to-br from-gray-800 to-gray-900 
      border border-gray-700 text-center
      shadow-[0_0_0px_rgba(255,215,0,0)]    
      transition-all duration-300
     hover:border-gray-300
      hover:shadow-[0_0_30px_rgba(255,255,255,0.18)]
    "
                >
                    <h2 className="text-2xl md:text-3xl font-bold mb-4 text-white">
                        About Me
                    </h2>

                    <p className="leading-7 text-base md:text-lg text-gray-300">
                        I am a MERN stack developer skilled in building responsive,
                        user-friendly, and scalable web applications. I have hands-on
                        experience with React, Node.js, Express, and MongoDB.
                    </p>
                </div>
            </section>


            {/* SKILLS */}
            <section id="skills" className="py-16 px-6 md:px-10 max-w-6xl mx-auto">
                <h2 className="text-2xl md:text-3xl font-bold mb-8 text-white text-center">Skills</h2>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
                    {["C/C++", "HTML", "CSS / Tailwind", "JavaScript", "React.js", "Node.js", "Express.js", "MongoDB", "Git / GitHub"].map((s) => (
                        <div key={s} className=" p-4 md:p-4 rounded-2xl 
      bg-gradient-to-br from-gray-800 to-gray-900 
      border border-gray-700 text-center
      shadow-[0_0_0px_rgba(255,215,0,0)]    
      transition-all duration-300
     hover:border-gray-300
      hover:shadow-[0_0_30px_rgba(255,255,255,0.18)]
    " style={{ willChange: "transform" }}>
                            <div className="text-base md:text-lg font-medium text-white">{s}</div>
                        </div>
                    ))}
                </div>
            </section>

            <section
                id="projects"
                ref={projectsRef}
                className="py-16 px-6 md:px-10 max-w-6xl mx-auto"
            >
                <h2 className="text-2xl md:text-3xl font-bold mb-6 text-white text-center">
                    Projects
                </h2>

                <div className="grid md:grid-cols-2 gap-6">
                    {[
                        {
                            title: "upSkillX",
                            desc: "Course-selling MERN platform with enrollment and course management.",
                            live: "https://up-skillx.vercel.app",
                            code: "https://github.com/krishna/upSkillX"
                        },
                        {
                            title: "White Screen Detector",
                            desc: "A tool that identifies and resolves blank screen issues in web applications.",
                            live: "https://white-screen.example.com",
                            code: "https://github.com/krishna/white-screen-detector"
                        },
                        {
                            title: "Blog Website",
                            desc: "A modern, fast, and responsive blog platform built with Vite and React.",
                            live: "https://your-blog-domain.com",
                            code: "https://github.com/krishna/your-blog-repo"
                        }


                    ].map((p) => (
                        <div
                            key={p.title}
                            className="project-card p-5 md:p-6 rounded-xl shadow-lg 
                    bg-gradient-to-br from-gray-800 to-gray-900 border border-gray-700 
                    transition-all duration-700 ease-out hover:scale-[1.0 
                    hover:shadow-[0_0_30px_rgba(255,255,255,0.18)]
                    hover:border-gray-300"
                            style={{ willChange: "transform" }}
                        >
                            <h3 className="text-lg md:text-2xl font-semibold mb-2 text-white">
                                {p.title}
                            </h3>

                            <p className="text-sm md:text-base text-gray-300 mb-4">{p.desc}</p>

                            <div className="flex gap-2">
                                <a
                                    className="px-3 py-1 rounded-md bg-rose-500/90 text-white text-sm font-medium hover:scale-105 transform transition"
                                    href={p.live}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                >
                                    Live
                                </a>
                                <a
                                    className="px-3 py-1 rounded-md bg-transparent border border-gray-700 text-gray-200 text-sm hover:bg-gray-800 transition"
                                    href={p.code}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                >
                                    Code
                                </a>
                            </div>
                        </div>
                    ))}
                </div>
            </section>


            {/* RESUME */}
            <section id="resume" className="py-16 px-6 md:px-10 max-w-4xl mx-auto bg-black/10 rounded-xl border border-gray-800">
                <h2 className="text-2xl md:text-3xl font-bold mb-4 text-center text-white">Resume</h2>
                <p className="text-base text-gray-300 text-center mb-4">Click to view or download my resume.</p>

                <div className="flex justify-center gap-4">

                    {/* VIEW RESUME */}
                    <a
                        href="../public/krishnaResume.pdf"   // <-- public/ mat likhna!
                        target="_blank"
                        rel="noopener noreferrer"
                        className="px-5 py-2 rounded-md bg-gradient-to-r from-cyan-400 to-blue-500 text-black font-semibold shadow hover:scale-105 transition"
                    >
                        View Resume
                    </a>

                    {/* DOWNLOAD RESUME */}
                    <a
                        href="/krishnaResume.pdf"   // <-- file yahi se load hogi
                        download="Krishna-Resume.pdf"
                        className="px-5 py-2 rounded-md bg-gray-800 text-white hover:scale-105 transition"
                    >
                        Download
                    </a>

                </div>
            </section>



            {/* CONTACT */}
            <section id="contact" className="py-16 px-6 md:px-10 max-w-4xl mx-auto text-center">
                <h2 className="text-2xl md:text-3xl font-bold mb-4 text-white">Contact</h2>
                <div className="flex justify-center gap-6 text-2xl text-gray-300">
                    <a
                        href="https://mail.google.com/mail/?view=cm&fs=1&to=krishnapatel71006@email.com"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="hover:text-rose-400"
                    >
                        <Mail />
                    </a>
                    <a href="https://github.com/krishnapatel10" className="hover:text-cyan-400"><Github /></a>
                    <a href="https://www.linkedin.com/in/krishna-patel-129443340/" className="hover:text-indigo-400"><Linkedin /></a>
                </div>
            </section>

            <footer className="py-6 text-center mt-10 text-gray-400">© {new Date().getFullYear()} Krishna Patel • All Rights Reserved</footer>
        </div>
    );
}
