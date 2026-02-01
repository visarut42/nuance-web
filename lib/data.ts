
export interface Artwork {
    id: string;
    title: string;
    desc: string;
    src: string;
    artistId: string;
    privacy?: 'public' | 'private';
}

export interface User {
    id: string;
    name: string;
    role: string;
    location: string;
    bio: string;
    avatar: string;
    stats: { works: number; followers: string; following: number; collabScore: number };
    tags: string[];
    artworks: Artwork[];
    availability: 'available' | 'looking' | 'busy';
}

// Local Art Files from public/artworks
const LOCAL_ART_FILES = [
    "abstract-6893362_1280.jpg", "ai-generated-8490664_1280.jpg", "ai-generated-8512952_1280.jpg",
    "ai-generated-9092548_1280.jpg", "ancient-5407191_1280.jpg", "art-7484806_1280.jpg",
    "art-8954127_1280.jpg", "background-5544689_1280.webp", "background-5544698_1280.jpg",
    "background-639039_1280.webp", "background-6556413_1280.webp", "balloons-2434982_1280.webp",
    "bird-3342446_1280.webp", "botanical-7498322_1280.jpg", "explosion-7818694_1280.jpg",
    "eye-4453129_1280.webp", "fairy-8668272_1280.jpg", "flowers-7492151_1280.jpg",
    "flowers-8288492_1280.jpg", "forest-7383165_1280.jpg", "hands-4496368_1280.webp",
    "heart-9205988_1280.jpg", "hellebore-7637542_1280.jpg", "ink-7294678_1280.jpg",
    "leaves-69999_1280.webp", "lotus-7535942_1280.jpg", "many-colors-4036742_1280.jpg",
    "marble-2390139_1280.webp", "mountains-5681801_1280.webp", "museum-6039288_1280.jpg",
    "texture-1909992_1280.webp", "underwater-7767303_1280.jpg", "watercolor-2480541_1280.webp",
    "watercolor-5062356_1280.webp", "watercolor-7107806_1280.jpg", "watercolor-portrait-1050717_1280.webp",
    "watercolor-portrait-1050718_1280.webp", "watercolor-portrait-1052456_1280.webp", "watercolour-4391310_1280.webp",
    "woman-6229693_1280.webp", "woman-9461838_1280.webp", "work-3803654_1280.jpg"
];

const NAMES = [
    "Linlada K.", "Pakorn P.", "Sarah J.", "Kaelen T.", "Mina W.", "Alex R."
];

const ROLES = [
    "จิตรกรสีน้ำมัน", "นักวาดภาพประกอบดิจิทัล", "คอนเซปต์อาร์ตติส", "ช่างภาพ", "ประติมากร",
    "นักวาดสีน้ำ", "ศิลปินสื่อผสม", "ศิลปินสตรีทอาร์ต", "นักออกแบบตัวอักษร", "3D โมเดลเลอร์"
];

export const generateUsers = (): User[] => {
    return NAMES.map((name, i) => {
        const userId = (i + 1).toString();
        // Exact 7 works per user to use all 42 images (6 users * 7 images = 42)
        const numWorks = 7;
        const userArtworks: Artwork[] = [];

        // Distribute images: User 0 gets 0-6, User 1 gets 7-13, etc.
        const startIdx = i * numWorks;

        for (let j = 0; j < numWorks; j++) {
            const imgFilename = LOCAL_ART_FILES[startIdx + j] || LOCAL_ART_FILES[j % LOCAL_ART_FILES.length];
            const src = `/artworks/${imgFilename}`;

            // Deterministic description
            const descriptions = [
                "ภาพร่างกระบวนการ",
                "แสงยามเช้า",
                "ทิวทัศน์แห่งอารมณ์",
                "การทดลองพื้นผิว",
                "ภาพเหมือนในจินตนาการ",
                "สีสันแห่งฤดูร้อน",
                "โครงสร้างที่ซ่อนอยู่"
            ];

            userArtworks.push({
                id: `${userId}-art-${j}`,
                title: `ผลงานชิ้นที่ ${j + 1}`,
                desc: descriptions[(i + j) % descriptions.length],
                src: src,
                artistId: userId
            });
        }

        const cities = ["กรุงเทพฯ, ไทย", "เชียงใหม่, ไทย", "ภูเก็ต, ไทย", "ขอนแก่น, ไทย", "โตเกียว, ญี่ปุ่น"];
        const bioThemes = ["ความฝัน", "ความจริง", "ความโกลาหล", "ความเงียบสงบ", "ธรรมชาติ"];
        const thaiRoles = [
            "จิตรกรสีน้ำมัน", "นักวาดภาพประกอบ", "คอนเซปต์อาร์ตติส", "ช่างภาพ", "ประติมากร",
            "นักวาดสีน้ำ", "ศิลปินสื่อผสม", "ศิลปินสตรีทอาร์ต", "นักออกแบบตัวอักษร", "3D โมเดลเลอร์"
        ];

        const availabilityStatus: ('available' | 'looking' | 'busy')[] = ['available', 'looking', 'busy', 'available', 'looking'];

        return {
            id: userId,
            name: name, // Leaving names in English for style, or could transliterate if requested. Usually names are okay in EN.
            role: thaiRoles[i % thaiRoles.length],
            location: cities[i % cities.length],
            bio: `สร้างสรรค์ศิลปะที่สำรวจรอยต่อระหว่าง${bioThemes[i % bioThemes.length]}และรูปทรง`,
            avatar: `/users/user${i + 1}.jpg`,
            // Deterministic stats
            stats: {
                works: userArtworks.length,
                followers: `${((i * 1.3) % 9 + 1).toFixed(1)}k`,
                following: (i * 17) % 200,
                collabScore: 80 + (i * 3) % 20
            },
            tags: ["ศิลปะ", "ออกแบบ", "สร้างสรรค์", "#DigitalArt", "#Surrealism"],
            artworks: userArtworks,
            availability: availabilityStatus[i % availabilityStatus.length]
        };
    });
};

export const MOCK_USERS = generateUsers();
export const ALL_ARTWORKS = MOCK_USERS.flatMap(u => u.artworks);
