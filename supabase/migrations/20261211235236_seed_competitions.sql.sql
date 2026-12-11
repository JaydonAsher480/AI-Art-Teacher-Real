/*
# Seed initial competitions

1. Purpose
- Adds three starting competitions so the Competitions view has content on first run:
  a monthly themed challenge, a weekly quick-fire, and a seasonal grand theme.
- Fixed UUIDs are used so replaying migrations on a fresh rebuild reproduces the
  same rows and submissions can safely reference them.
2. Tables modified
- `competitions` (insert only, guarded by ON CONFLICT DO NOTHING on the primary key)
*/

INSERT INTO competitions (id, title, theme, description, rules, token_prize, starts_at, ends_at)
VALUES
  ('11111111-1111-1111-1111-111111111111',
   'Light & Shadow',
   'Capture the drama of contrast',
   'This month, the masters challenge you to study light. Paint or draw any subject where light and shadow tell the story — a window-lit room, a face at dusk, a moonlit street. The master teacher will favor works that use value boldly and intentionally.',
   '["One submission per artwork","Work must be your own — AI-generated art is rejected","Any medium welcome: paint, pencil, digital, collage","Submit before the deadline — late entries wait for the next challenge"]'::jsonb,
   250,
   now() - interval '3 days',
   now() + interval '18 days'),

  ('22222222-2222-2222-2222-222222222222',
   'Tiny Worlds',
   'Small canvases, big imagination',
   'Create a complete world in miniature. A thumbnail landscape, an insect''s-eye view of your desk, a matchbox diorama. Precision and storytelling matter more than scale — show us a whole universe in a small frame.',
   '["Work should emphasize smallness or detail","Any medium welcome","One submission per artwork","Original human-made work only"]'::jsonb,
   150,
   now() - interval '1 day',
   now() + interval '6 days'),

  ('33333333-3333-3333-3333-333333333333',
   'The Color of Emotion',
   'Let feeling choose the palette',
   'Paint how an emotion looks. Joy, grief, restlessness, calm — but the subject matter matters less than the color choices. The winning piece uses hue, saturation, and temperature as its emotional vocabulary.',
   '["Color must carry the emotional weight of the piece","Any subject, any medium","One submission per artwork","Original human-made work only"]'::jsonb,
   300,
   now() - interval '10 days',
   now() + interval '32 days')
ON CONFLICT (id) DO NOTHING;
