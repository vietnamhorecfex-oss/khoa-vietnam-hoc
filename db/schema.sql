create table if not exists leaves (
  id         bigserial primary key,
  name       text not null,
  org        text not null default '',
  msg        text not null,
  created_at timestamptz not null default now()
);

-- ẩn ý tưởng không phù hợp: update leaves set hidden = true where id = 12;
alter table leaves add column if not exists hidden boolean not null default false;
-- chống spam theo IP người gửi
alter table leaves add column if not exists ip text not null default '';
-- chống lá trùng khi điện thoại gửi lại sau lỗi mạng
alter table leaves add column if not exists cid text;
create unique index if not exists leaves_cid on leaves (cid);

-- chữ trên giao diện do admin sửa ở /admin > Nội dung; không có dòng = dùng chữ mặc định trong lib/texts.js
create table if not exists site_texts (
  key        text primary key,
  value      text not null,
  updated_at timestamptz not null default now()
);
