-- Paste one of these into the Supabase SQL editor. They return counts, not names.

-- Learners, and how many finished the course
select count(*) as learners,
       count(*) filter (where data->'done' ? 'p2') as finished_path,
       count(*) filter (where data->'done' ? 'ip2') as finished_internship,
       count(*) filter (where updated_at > now() - interval '7 days') as active_this_week
from public.learners;

-- How many people finished each part, in order
select p.part, count(l.*) as finished
from unnest(array['l1','l2','l3','p1','l4','l5','p2','i1','i2','i3','ip1','i4','i5','ip2']) with ordinality as p(part, n)
left join public.learners l on l.data->'done' ? p.part
group by p.part, p.n order by p.n;

-- Which courses people want next
select vote, count(*) from public.learners, jsonb_array_elements_text(coalesce(data->'votes', '[]')) as vote
group by vote order by count(*) desc;

-- Learners by department
select data->>'department' as department, count(*) from public.learners group by 1 order by 2 desc;
