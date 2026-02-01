# วิธีการตั้งค่า Discord Login (How to enable Discord Login)

เพื่อให้ปุ่ม Discord ใช้งานได้จริง คุณต้องตั้งค่าใน **Discord Developer Portal** และ **Supabase Dashboard** ครับ

## ขั้นตอนที่ 1: สร้างแอปใน Discord Developer Portal
1. ไปที่ [Discord Developer Portal](https://discord.com/developers/applications)
2. กดปุ่ม **New Application** (มุมขวาบน)
3. ตั้งชื่อแอป (เช่น `Nuance` หรือชื่อโปรเจกต์ของคุณ) แล้วกด **Create**

## ขั้นตอนที่ 2: ตั้งค่า OAuth2
1. ที่เมนูด้านซ้าย เลือก **OAuth2**
2. คัดลอก **Client ID** เก็บไว้
3. กดปุ่ม **Reset Secret** เพื่อรับ **Client Secret** -> คัดลอกเก็บไว้
4. กดปุ่ม **General** ภายใต้เมนู OAuth2 (หรือเลื่อนลงมาข้างล่างในหน้าเดิม)
5. ตรงหัวข้อ **Redirects** ให้กด **Add Redirect**
6. ใส่ URL ของ Supabase (ต้องเป๊ะ): 
   ```
   https://pswsvvvgdknonnwddrsa.supabase.co/auth/v1/callback
   ```
7. กด **Save Changes** (แถบสีเขียวด้านล่าง)

## ขั้นตอนที่ 3: เปิดใช้งานใน Supabase Dashboard
1. ไปที่ [Supabase Dashboard](https://supabase.com/dashboard/project/pswsvvvgdknonnwddrsa/auth/providers)
2. เลือกเมนู **Authentication** > **Providers**
3. เลือก **Discord**
4. กดเปิดสวิตช์ **Enable Sign in with Discord**
5. กรอกข้อมูลที่ได้จาก Discord:
   - **Client ID**: (วางรหัสที่คัดลอกมา)
   - **Client Secret**: (วางรหัสที่คัดลอกมา)
6. กด **Save**

---

### ทดสอบการใช้งาน
เมื่อตั้งค่าเสร็จแล้ว กลับมาที่หน้า Login ของแอปคุณ แล้วกดปุ่ม Discord ได้เลยครับ ระบบจะพาไปหน้ายืนยันสิทธิ์ของ Discord แล้วกลับมาที่หน้า Profile ของคุณ!
