// --- Science Engine: Chemistry Database & Simulator ---

const ChemicalDB = {
    solutes: {
        salt: {
            name: "เกลือแกง (NaCl)",
            desc: "สารส้ม/เกลือ มีขั้วสูง ละลายได้ดีมากในน้ำ แต่ไม่ละลายในน้ำมัน",
            solubility: { water: 1.0, ethanol: 0.1, oil: 0.0 },
            baseColor: "#ffffff",
            solutionColor: "#e6f2ff",
            speech: "เกลือแกงหรือโซเดียมคลอไรด์ เป็นตัวละลายที่มีขั้ว ละลายได้ดีที่สุดในน้ำ"
        },
        sugar: {
            name: "น้ำตาลทราย (C12H22O11)",
            desc: "โมเลกุลมีขั้วขนาดใหญ่ ละลายได้ดีมากในน้ำ รวดเร็วเมื่อร้อน",
            solubility: { water: 1.2, ethanol: 0.2, oil: 0.0 },
            baseColor: "#ffffff",
            solutionColor: "#fffbeb",
            speech: "น้ำตาลทรายเป็นสารอินทรีย์มีขั้ว ละลายน้ำได้ดีมากโดยเฉพาะอุณหภูมิสูง"
        },
        copper_sulfate: {
            name: "จุนสี (CuSO4)",
            desc: "สารประกอบอนินทรีย์สีฟ้าสวยงาม ละลายได้ดีในน้ำ ให้สารละลายสีน้ำเงินใส",
            solubility: { water: 0.8, ethanol: 0.0, oil: 0.0 },
            baseColor: "#3b82f6",
            solutionColor: "#1e3a8a",
            speech: "จุนสี หรือคอปเปอร์ทูซัลเฟต ละลายน้ำแล้วจะได้สารละลายสีน้ำเงินใสเปล่งประกาย"
        },
        permanganate: {
            name: "ด่างทับทิม (KMnO4)",
            desc: "ผลึกสีม่วงเข้ม ละลายน้ำได้ดี ให้สารละลายสีม่วง/แดงชมพู",
            solubility: { water: 0.9, ethanol: 0.0, oil: 0.0 },
            baseColor: "#8b5cf6",
            solutionColor: "#701a75",
            speech: "ด่างทับทิม หรือโพแทสเซียมเปอร์แมงกาเนต เมื่อละลายน้ำจะให้สีม่วงเข้มสวยงาม"
        },
        borneol: {
            name: "พิมเสน (C10H18O)",
            desc: "สารไม่มีขั้ว ระเหยง่าย ไม่ละลายในน้ำ แต่ละลายได้ดีมากในแอลกอฮอล์",
            solubility: { water: 0.0, ethanol: 1.0, oil: 0.5 },
            baseColor: "#e2e8f0",
            solutionColor: "#f1f5f9",
            speech: "พิมเสนเป็นสารไม่มีขั้ว จึงไม่ละลายน้ำ แต่ละลายได้ดีในแอลกอฮอล์ตามหลักไล้วค์ดิสซอฟต์ไล้วค์"
        },
        naphthalene: {
            name: "ลูกเหม็น (C10H8)",
            desc: "ไฮโดรคาร์บอนไม่มีขั้ว ไม่ละลายน้ำ ละลายได้ในตัวทำละลายอินทรีย์และน้ำมัน",
            solubility: { water: 0.0, ethanol: 0.6, oil: 0.8 },
            baseColor: "#94a3b8",
            solutionColor: "#cbd5e1",
            speech: "ลูกเหม็นหรือแนฟทาลีน ไม่มีขั้ว ไม่สามารถละลายในน้ำได้ แต่ละลายได้ดีในน้ำมันและแอลกอฮอล์"
        }
    },

    solvents: {
        water: {
            name: "น้ำ (H2O)",
            desc: "ตัวทำละลายสากล มีขั้วสูงมาก ละลายสารมีขั้วและสารไอออนิกได้ดีเยี่ยม",
            baseColor: "rgba(14, 165, 233, 0.2)",
            speech: "น้ำ เป็นตัวทำละลายสากลที่มีขั้วสูงมาก"
        },
        ethanol: {
            name: "แอลกอฮอล์ (C2H5OH)",
            desc: "ตัวทำละลายกึ่งมีขั้ว ละลายได้ทั้งสารมีขั้วบางชนิดและสารไม่มีขั้ว",
            baseColor: "rgba(168, 85, 247, 0.2)",
            speech: "แอลกอฮอล์ หรือเอทานอล สามารถทำละลายสารได้หลากหลาย ทั้งมีขั้วและไม่มีขั้ว"
        },
        oil: {
            name: "น้ำมันพืช (Lipid)",
            desc: "ตัวทำละลายไม่มีขั้ว ละลายไขมัน แว็กซ์ และสารอินทรีย์ไม่มีขั้วได้ดี",
            baseColor: "rgba(234, 179, 8, 0.2)",
            speech: "น้ำมันพืช เป็นตัวทำละลายไม่มีขั้ว ละลายสารไม่มีขั้วได้ดี"
        }
    },

    // All knowledge entries for the game collection items
    knowledgeBase: [
        // Solvents
        { label: "น้ำ (H2O)", type: "solvent", speech: "น้ำ คือตัวทำละลายสากล มีขั้วสูง" },
        { label: "เอทานอล", type: "solvent", speech: "เอทานอล หรือแอลกอฮอล์ เป็นตัวทำละลายกึ่งมีขั้ว" },
        { label: "เฮกเซน", type: "solvent", speech: "เฮกเซน เป็นตัวทำละลายอินทรีย์ที่ไม่มีขั้ว" },
        { label: "น้ำมันเบนซิน", type: "solvent", speech: "น้ำมันเบนซิน เป็นตัวทำละลายไฮโดรคาร์บอน" },
        { label: "กรดส้ม (น้ำ)", type: "solvent", speech: "กรดน้ำส้มเข้มข้น ทำหน้าที่เป็นตัวทำละลายในน้ำส้มสายชู" },

        // Solutes
        { label: "เกลือแกง (NaCl)", type: "solute", speech: "เกลือแกงเป็นตัวละลายแบบสารประกอบไอออนิก" },
        { label: "น้ำตาลทราย", type: "solute", speech: "น้ำตาลทรายเป็นตัวละลายอินทรีย์ มีขั้ว" },
        { label: "ด่างทับทิม", type: "solute", speech: "ด่างทับทิมสีม่วง เป็นตัวละลายที่มีฤทธิ์ออกซิไดซ์" },
        { label: "จุนสี (คอปเปอร์)", type: "solute", speech: "จุนสีละลายน้ำแล้วได้สีฟ้าใส เป็นตัวละลาย" },
        { label: "พิมเสน", type: "solute", speech: "พิมเสน เป็นตัวละลายไม่มีขั้ว ละลายในแอลกอฮอล์" },
        { label: "ลูกเหม็น", type: "solute", speech: "ลูกเหม็นหรือแนฟทาลีน เป็นตัวละลายไฮโดรคาร์บอนไม่มีขั้ว" },
        { label: "แก๊สออกซิเจน", type: "solute", speech: "แก๊สออกซิเจนละลายในน้ำ เป็นตัวละลายสำคัญต่อสัตว์น้ำ" },
        { label: "แก๊สคาร์บอนฯ", type: "solute", speech: "แก๊สคาร์บอนไดออกไซด์เป็นตัวละลายในน้ำอัดลม ทำให้เกิดฟองซ่า" },

        // Factors
        { label: "เพิ่มอุณหภูมิ (ต้ม)", type: "factor", speech: "การเพิ่มอุณหภูมิช่วยให้ระบบดูดความร้อนละลายได้เร็วและมากขึ้น" },
        { label: "การคน/การเขย่า", type: "factor", speech: "การคนช่วยเร่งให้ตัวทำละลายและตัวละลายสัมผัสกันเร็วขึ้น" },
        { label: "ทุบ/บดให้ละเอียด", type: "factor", speech: "การบดช่วยเพิ่มพื้นที่ผิวสัมผัส ทำให้ตัวละลายแพร่ได้รวดเร็ว" },
        { label: "เพิ่มปริมาณน้ำ", type: "factor", speech: "การเพิ่มปริมาณตัวทำละลายช่วยลดความอิ่มตัว ทำให้ละลายเพิ่มได้อีก" },

        // Solutions
        { label: "น้ำเชื่อม (ใส)", type: "solution", speech: "น้ำเชื่อมเป็นสารละลายของเหลวที่ประกอบด้วยน้ำและน้ำตาลทราย" },
        { label: "น้ำเกลือแร่", type: "solution", speech: "น้ำเกลือแร่เป็นสารละลายนำไฟฟ้า ประกอบด้วยน้ำและไอออนต่างๆ" },
        { label: "ทองเหลือง (แข็ง)", type: "solution", speech: "ทองเหลืองเป็นสารละลายของแข็ง ประกอบด้วยทองแดงและสังกะสี" },
        { label: "นาก (Pink Gold)", type: "solution", speech: "นากเป็นสารละลายของแข็ง ทำจากทองคำ ทองแดง และเงิน" },
        { label: "อากาศที่เราหายใจ", type: "solution", speech: "อากาศเป็นสารละลายสถานะแก๊ส มีแก๊สไนโตรเจนเป็นตัวทำละลาย" },
        { label: "น้ำอัดลม", type: "solution", speech: "น้ำอัดลมเป็นสารละลายมีแก๊สคาร์บอนไดออกไซด์ละลายในของเหลว" },
        { label: "ทินเจอร์ไอโอดีน", type: "solution", speech: "ทินเจอร์ไอโอดีนเป็นสารละลายของเหลว ใช้ล้างแผลภายนอก" },
        { label: "น้ำส้มสายชู", type: "solution", speech: "น้ำส้มสายชูเป็นสารละลาย ประกอบด้วยกรดน้ำส้มละลายในน้ำห้าเปอร์เซ็นต์" },

        // Non-solutions (Colloids & Suspensions - Obstacles/Wrong targets)
        { label: "น้ำนมดิบ", type: "nonsolution", speech: "น้ำนมเป็นคอลลอยด์ประเภทอิมัลชัน ไขมันไม่ละลายเป็นเนื้อเดียวกับน้ำ" },
        { label: "น้ำแป้งดิบ", type: "nonsolution", speech: "น้ำแป้งเย็นเป็นสารแขวนลอย เมื่อตั้งทิ้งไว้จะตกตะกอน" },
        { label: "น้ำโคลนแดง", type: "nonsolution", speech: "น้ำโคลนเป็นสารแขวนลอย อนุภาคดินมีขนาดใหญ่และตกตะกอนได้" },
        { label: "หมอก/ควันไฟ", type: "nonsolution", speech: "หมอกและควันเป็นคอลลอยด์ประเภทละอองลอย มีอนุภาคเล็กแขวนลอยในอากาศ" },
        { label: "น้ำสลัด", type: "nonsolution", speech: "น้ำสลัดเป็นอิมัลชันที่ใช้น้ำส้มสายชูและน้ำมันพืชเชื่อมด้วยไข่แดง" }
    ]
};

const CampaignLevels = [
    {
        level: 1,
        title: "ผู้ค้นพบสารตั้งต้น",
        target: "solvent",
        text: "เก็บ 'ตัวทำละลาย' (Solvent) เท่านั้น!",
        speed: 3.5,
        targetScore: 100,
        desc: "ในระดับนี้ รถซิ่งสารละลายต้องเก็บสารที่เป็น 'ตัวทำละลาย' ซึ่งมีปริมาณมากที่สุดในระบบ เพื่อใช้เป็นตัวหลักในการทำละลายสารอื่นๆ!"
    },
    {
        level: 2,
        title: "นักล่าตัวละลาย",
        target: "solute",
        text: "เก็บ 'ตัวละลาย' (Solute) เท่านั้น!",
        speed: 4.2,
        targetScore: 220,
        desc: "ภารกิจต่อไปคือเก็บสารที่เป็น 'ตัวละลาย' สารที่มีปริมาณน้อยกว่า หรือถูกละลายกระจายอยู่ในระบบ เช่น เกลือ น้ำตาล แก๊สคาร์บอนไดออกไซด์!"
    },
    {
        level: 3,
        title: "วิศวกรเร่งความเร็ว",
        target: "factor",
        text: "เก็บ 'ปัจจัยเร่งการละลาย' เท่านั้น!",
        speed: 5.0,
        targetScore: 350,
        desc: "เร่งความเร็วโมเลกุล! เก็บปัจจัยที่ทำให้อนุภาคชนกันเร็วขึ้น เช่น การบดสารเพื่อเพิ่มพื้นที่ผิว การเพิ่มอุณหภูมิ และการคนสาร"
    },
    {
        level: 4,
        title: "ผู้กลั่นสารละลายขั้นเทพ",
        target: "solution",
        text: "เก็บ 'สารละลายเนื้อเดียว' (Solution) เท่านั้น!",
        speed: 5.8,
        targetScore: 500,
        desc: "ระดับสุดท้าย! ค้นหา 'สารละลายที่สมบูรณ์' (เนื้อสารผสมกลมกลืนเป็นเนื้อเดียวกัน) หลีกเลี่ยงคอลลอยด์และสารแขวนลอยที่เป็นสิ่งกีดขวาง!"
    }
];

/**
 * Calculates the dissolving simulation outputs based on chemical properties.
 * 
 * @param {string} soluteId - ID in ChemicalDB.solutes
 * @param {string} solventId - ID in ChemicalDB.solvents
 * @param {number} temp - Temperature in Celsius (0 - 100)
 * @param {number} stirring - Stirring speed index (0: None, 1: Slow, 2: Fast)
 * @param {number} size - Particle size index (0: Chunks/ก้อนใหญ่, 1: Granules/เกล็ดละเอียด, 2: Powder/บดผง)
 * @returns {object} Simulation results
 */
function runDissolveSimulation(soluteId, solventId, temp, stirring, size) {
    const solute = ChemicalDB.solutes[soluteId];
    const solvent = ChemicalDB.solvents[solventId];

    if (!solute || !solvent) {
        return {
            dissolves: false,
            time: Infinity,
            explanation: "ไม่พบข้อมูลสารละลายหรือตัวทำละลายนี้ในฐานข้อมูล",
            color: "#6b7280"
        };
    }

    const baseSolubility = solute.solubility[solventId] || 0;

    // Check if solubility is 0 (i.e. insoluble)
    if (baseSolubility === 0) {
        let reason = `**${solute.name}** ไม่สามารถละลายใน **${solvent.name}** ได้เลย`;
        if (soluteId === "borneol" || soluteId === "naphthalene") {
            reason += ` เนื่องจากพิมเสนและลูกเหม็นเป็นโมเลกุลไม่มีขั้ว จึงไม่ละลายในน้ำที่มีขั้วสูง (หลักการ Like Dissolves Like)`;
        } else {
            reason += ` เนื่องจากความต่างขั้วของสาร (ตัวละลายมีขั้วสูงแต่ตัวทำละลายไม่มีขั้ว)`;
        }
        return {
            dissolves: false,
            time: Infinity,
            explanation: reason,
            color: solvent.baseColor // remains unchanged
        };
    }

    // Base time to dissolve in seconds (lower is faster)
    let dissolveTime = 30 / baseSolubility;

    // Adjustments:
    // 1. Temperature: higher temperature reduces dissolve time (increases particle energy)
    // Formula factor: temp ranges 0-100. Let's make temp 100 reduce time by 60%
    const tempFactor = 1 - (temp / 100) * 0.6;
    dissolveTime *= tempFactor;

    // 2. Stirring: none (1.0), slow (0.6), fast (0.3)
    const stirringFactors = [1.0, 0.65, 0.3];
    const stirringFactor = stirringFactors[stirring] !== undefined ? stirringFactors[stirring] : 1.0;
    dissolveTime *= stirringFactor;

    // 3. Size: chunks (1.2), granules (0.8), powder (0.4)
    const sizeFactors = [1.3, 0.8, 0.35];
    const sizeFactor = sizeFactors[size] !== undefined ? sizeFactors[size] : 1.0;
    dissolveTime *= sizeFactor;

    // Constrain dissolve time
    dissolveTime = Math.max(1.5, Math.round(dissolveTime * 10) / 10);

    // Calculate dynamic solution color blending
    // Blend solute base color with solvent base color based on dissolution success
    const resultColor = solute.solutionColor;

    // Formulate the educational analysis text
    let analysisText = `**${solute.name}** สามารถละลายใน **${solvent.name}** ได้สำเร็จ!\n\n`;
    analysisText += `⏱️ **เวลาที่ใช้ในการละลาย:** \`${dissolveTime} วินาที\`\n\n`;
    analysisText += `🔬 **วิเคราะห์ปัจจัยวิทยาศาสตร์:**\n`;
    
    // Add size reasoning
    if (size === 2) {
        analysisText += `- **ขนาดสาร (บดผง):** การบดสารละลายช่วยเพิ่ม *พื้นที่ผิวสัมผัส* ทำให้โมเลกุลน้ำล้อมรอบและแทรกตัวเข้าทำละลายได้เร็วกว่าก้อนใหญ่มาก\n`;
    } else if (size === 0) {
        analysisText += `- **ขนาดสาร (ก้อนใหญ่):** การมีพื้นที่ผิวสัมผัสสัมพัทธ์น้อย ทำให้โมเลกุลภายนอกต้องค่อยๆ กัดเซาะ ใช้เวลานานกว่าปกติ\n`;
    }

    // Add temp reasoning
    if (temp > 60) {
        analysisText += `- **อุณหภูมิสูง (${temp}°C):** ความร้อนเพิ่มพลังงานจลน์ให้โมเลกุล ทำให้ตัวทำละลายและตัวละลายเคลื่อนที่ชนกันถี่และรุนแรงขึ้น\n`;
    } else if (temp < 15) {
        analysisText += `- **อุณหภูมิต่ำ (${temp}°C):** โมเลกุลเคลื่อนที่ช้าลง แรงยึดเหนี่ยวของแข็งถูกทำลายช้าลง ทำให้ละลายได้เชื่องช้ามาก\n`;
    }

    // Add stirring reasoning
    if (stirring === 2) {
        analysisText += `- **การคน (เร็ว):** เป็นการพาอนุภาคที่ละลายแล้วออกจากรอบๆ ผิวหน้าของแข็งอย่างรวดเร็ว ส่งอนุภาคตัวทำละลายชุดใหม่เข้าไปสัมผัสสารอย่างต่อเนื่อง\n`;
    } else if (stirring === 0) {
        analysisText += `- **ไม่มีการคน:** โมเลกุลแพร่กระจายช้าๆ ตามแรงโน้มถ่วงธรรมชาติ ทำให้บริเวณใกล้เคียงเกิดความเข้มข้นอิ่มตัวชั่วคราวชะลอการละลาย\n`;
    }

    return {
        dissolves: true,
        time: dissolveTime,
        explanation: analysisText,
        color: resultColor
    };
}
