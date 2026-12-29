CREATE TABLE invitations (
  id TEXT PRIMARY KEY, owner TEXT NOT NULL REFERENCES user(id),
  slug TEXT NOT NULL UNIQUE, draft TEXT NOT NULL CHECK(json_valid(draft)),
  version INTEGER NOT NULL DEFAULT 1, published TEXT, live INTEGER NOT NULL DEFAULT 0,
  pro INTEGER NOT NULL DEFAULT 0, updated INTEGER NOT NULL,
  notify INTEGER NOT NULL DEFAULT 0, unsubscribe TEXT UNIQUE
);
CREATE INDEX invitations_owner ON invitations(owner,updated);
CREATE INDEX invitations_notify ON invitations(notify) WHERE notify=1;
CREATE TABLE revisions (
  invitation TEXT NOT NULL REFERENCES invitations(id), version INTEGER NOT NULL,
  document TEXT NOT NULL, created INTEGER NOT NULL, PRIMARY KEY(invitation,version)
);
CREATE TRIGGER save_revision AFTER UPDATE OF published ON invitations WHEN NEW.published IS NOT NULL
BEGIN
  INSERT INTO revisions VALUES (NEW.id,NEW.version,NEW.published,NEW.updated);
END;
CREATE TABLE components (
  key TEXT PRIMARY KEY, label TEXT NOT NULL, pro INTEGER NOT NULL, active INTEGER NOT NULL DEFAULT 1
);
INSERT INTO components (key,label,pro) VALUES
 ('intro.simple','Lời mời',0),('intro.envelope','Phong bì mở thư',1),
 ('hero.single','Ảnh dọc',0),('hero.arch','Khung vòm',1),
 ('family.simple','Danh sách',0),('family.columns','Đối xứng',1),
 ('event.card','Thẻ sự kiện',0),('event.timeline','Dòng thời gian',1),
 ('map.link','Mở Google Maps',0),('map.card','Thẻ địa điểm',1),
 ('gallery.grid','Lưới ảnh',0),('gallery.slides','Trượt ảnh',1),
 ('counter.simple','Đếm ngày',0),('counter.tiles','Lịch ô số',1);
CREATE TABLE media (
  id TEXT PRIMARY KEY, invitation TEXT NOT NULL REFERENCES invitations(id), mime TEXT NOT NULL
);
CREATE INDEX media_invitation ON media(invitation);
CREATE TABLE orders (
  code INTEGER PRIMARY KEY, invitation TEXT NOT NULL REFERENCES invitations(id),
  amount INTEGER NOT NULL, link TEXT UNIQUE, checkout TEXT, reference TEXT UNIQUE, paid INTEGER,
  created INTEGER NOT NULL
);
CREATE INDEX orders_invitation ON orders(invitation,created);
CREATE TRIGGER unlock_pro AFTER UPDATE OF paid ON orders WHEN OLD.paid IS NULL AND NEW.paid IS NOT NULL
BEGIN
  UPDATE invitations SET pro=1 WHERE id=NEW.invitation;
END;
CREATE TABLE audit (id INTEGER PRIMARY KEY, actor TEXT NOT NULL, action TEXT NOT NULL, created INTEGER NOT NULL);
CREATE TABLE deliveries (
  invitation TEXT NOT NULL REFERENCES invitations(id), year INTEGER NOT NULL, sent INTEGER,
  PRIMARY KEY(invitation,year)
);
