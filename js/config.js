// إعدادات Tailwind ومجلدات أرشيف 221B
tailwind.config = {
            darkMode: 'class',
            theme: {
                extend: {
                    fontFamily: {
                        serif: ['"Amiri"', 'serif'],
                        sans: ['"Cairo"', 'sans-serif'],
                    },
                    colors: {
                        midnight: {
                            950: '#07090d',
                            900: '#0a0c10',
                            850: '#0e1219',
                            800: '#11151e',
                        },
                        parchment: {
                            900: '#151a24',
                            850: '#181e2a',
                            800: '#1b212e',
                            700: '#242c3d',
                        },
                        brass: {
                            600: '#8c6d2e',
                            500: '#c8a152',
                            400: '#e2bf72',
                            300: '#f0d596',
                        },
                        ivory: {
                            100: '#f7f2e7',
                            200: '#ede5d2',
                            300: '#d6ccb8',
                        },
                        wax: {
                            crimson: '#8c1d24',
                            crimsonLight: '#b32831',
                            emerald: '#1f6e4a',
                            emeraldLight: '#288c5e',
                        }
                    }
                }
            }
        }

const ARCHIVE_VOLUMES = [
            { vol: "المجلد الأول", category: "الغرف المغلقة", target: 20, desc: "جرائم وقعت خلف أبواب ونوافذ موصدة من الداخل" },
            { vol: "المجلد الثاني", category: "التناقض الزمني", target: 20, desc: "حجج غياب متضاربة، قطارات، وساعات متوقفة" },
            { vol: "المجلد الثالث", category: "مسرح الجريمة والأدلة الدقيقة", target: 20, desc: "تحليل الرماد، الطين، الشموع، والآثار الصامتة" },
            { vol: "المجلد الرابع", category: "التزوير والخداع", target: 20, desc: "وصايا مزورة، أختام مكررة، وانتحال صفة" },
            { vol: "المجلد الخامس", category: "الاختفاء والرسائل المشفرة", target: 20, desc: "رموز فلكية، مذكرات ناقصة، واختفاء غامض" }
        ];
