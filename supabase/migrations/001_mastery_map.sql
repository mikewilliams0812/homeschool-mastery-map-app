-- Homeschool Mastery Map — Phase 1 schema
-- Run against Supabase SQL editor

-- Families (households)
CREATE TABLE IF NOT EXISTS mm_families (
  id TEXT PRIMARY KEY DEFAULT gen_random_uuid()::text,
  name TEXT NOT NULL,
  state TEXT NOT NULL DEFAULT 'IN',
  username TEXT UNIQUE NOT NULL,
  pin_hash TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- Children
CREATE TABLE IF NOT EXISTS mm_children (
  id TEXT PRIMARY KEY DEFAULT gen_random_uuid()::text,
  family_id TEXT NOT NULL REFERENCES mm_families(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  birthdate DATE NOT NULL,
  grade_override INTEGER,
  color TEXT NOT NULL DEFAULT '#3D6B4F',
  created_at TIMESTAMPTZ DEFAULT now()
);

-- Standards
CREATE TABLE IF NOT EXISTS mm_standards (
  code TEXT PRIMARY KEY,
  description TEXT NOT NULL,
  parent_friendly_title TEXT,
  parent_friendly_explanation TEXT,
  subject TEXT NOT NULL,
  grade INTEGER NOT NULL,
  domain TEXT NOT NULL,
  category TEXT,
  state TEXT NOT NULL DEFAULT 'IN',
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- Mastery tracking (per child, per standard)
CREATE TABLE IF NOT EXISTS mm_mastery (
  id TEXT PRIMARY KEY DEFAULT gen_random_uuid()::text,
  child_id TEXT NOT NULL REFERENCES mm_children(id) ON DELETE CASCADE,
  standard_code TEXT NOT NULL REFERENCES mm_standards(code),
  status TEXT NOT NULL DEFAULT 'not_started'
    CHECK (status IN ('not_started', 'in_progress', 'mastered', 'skipped')),
  priority TEXT CHECK (priority IN ('essential', 'useful', 'optional', 'skip')),
  is_hidden BOOLEAN DEFAULT false,
  updated_at TIMESTAMPTZ DEFAULT now(),
  UNIQUE(child_id, standard_code)
);

-- Standard notes (append-only parent notes per child per standard)
CREATE TABLE IF NOT EXISTS mm_standard_notes (
  id TEXT PRIMARY KEY DEFAULT gen_random_uuid()::text,
  child_id TEXT NOT NULL REFERENCES mm_children(id) ON DELETE CASCADE,
  standard_code TEXT NOT NULL REFERENCES mm_standards(code),
  note_text TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- Mastery history (status change log)
CREATE TABLE IF NOT EXISTS mm_mastery_history (
  id TEXT PRIMARY KEY DEFAULT gen_random_uuid()::text,
  child_id TEXT NOT NULL REFERENCES mm_children(id) ON DELETE CASCADE,
  standard_code TEXT NOT NULL,
  old_status TEXT,
  new_status TEXT NOT NULL,
  source_type TEXT DEFAULT 'parent',
  changed_at TIMESTAMPTZ DEFAULT now()
);

-- Seed: Indiana standards sample data
INSERT INTO mm_standards (code, description, parent_friendly_title, parent_friendly_explanation, subject, grade, domain) VALUES
-- Math Grade 4 — Number Sense
('IN.MATH.4.NS.1', 'Read and write whole numbers up to 1,000,000. Use words, models, standard form and expanded form to represent and show equivalent forms of whole numbers up to 1,000,000.', 'Reading and Writing Large Numbers', 'Your child learns to read, write, and understand numbers all the way up to one million.', 'Math', 4, 'Number Sense'),
('IN.MATH.4.NS.2', 'Compare two whole numbers up to 1,000,000 using >, =, and < symbols.', 'Comparing Large Numbers', 'Your child compares big numbers and uses symbols to show which is larger or smaller.', 'Math', 4, 'Number Sense'),
('IN.MATH.4.NS.3', 'Round whole numbers to any place value up to 100,000.', 'Rounding Numbers', 'Your child learns to round numbers to the nearest ten, hundred, thousand, or more.', 'Math', 4, 'Number Sense'),
('IN.MATH.4.NS.4', 'Find all factor pairs for a whole number in the range 1–100.', 'Finding Factors', 'Your child discovers all the numbers that divide evenly into a given number.', 'Math', 4, 'Number Sense'),
('IN.MATH.4.NS.5', 'Multiply fluently within 100 and use multiplication and division within 100 to solve word problems.', 'Multiplication and Division Fluency', 'Your child becomes quick and confident with multiplication and division facts.', 'Math', 4, 'Number Sense'),

-- Math Grade 4 — Computation and Algebra
('IN.MATH.4.CA.1', 'Add and subtract multi-digit whole numbers fluently using a standard algorithmic approach.', 'Adding and Subtracting Large Numbers', 'Your child becomes fluent at adding and subtracting numbers with multiple digits.', 'Math', 4, 'Computation and Algebra'),
('IN.MATH.4.CA.2', 'Multiply a whole number of up to four digits by a one-digit whole number and multiply two two-digit numbers, using strategies based on place value and the properties of operations.', 'Multiplying Numbers', 'Your child multiplies larger numbers using place value strategies.', 'Math', 4, 'Computation and Algebra'),
('IN.MATH.4.CA.3', 'Find whole-number quotients and remainders with up to four-digit dividends and one-digit divisors, using strategies based on place value.', 'Dividing Numbers', 'Your child learns to divide larger numbers and understand remainders.', 'Math', 4, 'Computation and Algebra'),
('IN.MATH.4.CA.4', 'Add and subtract fractions and mixed numbers with like denominators.', 'Adding and Subtracting Fractions', 'Your child adds and subtracts fractions that have the same bottom number.', 'Math', 4, 'Computation and Algebra'),
('IN.MATH.4.CA.5', 'Express a fraction with denominator 10 as an equivalent fraction with denominator 100.', 'Equivalent Fractions with 10 and 100', 'Your child converts fractions like 3/10 into 30/100.', 'Math', 4, 'Computation and Algebra'),
('IN.MATH.4.CA.6', 'Understand addition and subtraction of fractions as joining and separating parts referring to the same whole.', 'Understanding Fraction Operations', 'Your child understands what it really means to add and subtract fractions.', 'Math', 4, 'Computation and Algebra'),

-- Math Grade 4 — Measurement
('IN.MATH.4.M.1', 'Measure length to the nearest quarter-inch, eighth-inch, and millimeter.', 'Precise Measuring', 'Your child measures things very precisely using rulers and metric tools.', 'Math', 4, 'Measurement'),
('IN.MATH.4.M.2', 'Know relative sizes of measurement units within one system. Record measurement equivalents in a two-column table.', 'Understanding Measurement Units', 'Your child learns how measurement units relate to each other (feet to inches, etc.).', 'Math', 4, 'Measurement'),
('IN.MATH.4.M.3', 'Apply the area and perimeter formulas for rectangles in real world and mathematical problems.', 'Area and Perimeter', 'Your child uses formulas to find the area and perimeter of rectangles.', 'Math', 4, 'Measurement'),
('IN.MATH.4.M.4', 'Recognize angles as geometric shapes that are formed wherever two rays share a common endpoint, and understand concepts of angle measurement.', 'Understanding Angles', 'Your child learns what angles are and how they are measured.', 'Math', 4, 'Measurement'),

-- Math Grade 4 — Geometry
('IN.MATH.4.G.1', 'Draw points, lines, line segments, rays, angles, and perpendicular and parallel lines. Identify these in two-dimensional figures.', 'Lines and Angles', 'Your child draws and identifies different kinds of lines and angles.', 'Math', 4, 'Geometry'),
('IN.MATH.4.G.2', 'Classify two-dimensional figures based on the presence or absence of parallel or perpendicular lines, or the presence or absence of angles of a specified size.', 'Classifying Shapes', 'Your child sorts shapes by their properties like parallel sides or right angles.', 'Math', 4, 'Geometry'),
('IN.MATH.4.G.3', 'Recognize a line of symmetry for a two-dimensional figure as a line across the figure such that the figure can be folded along the line into matching parts.', 'Lines of Symmetry', 'Your child finds lines of symmetry in shapes and figures.', 'Math', 4, 'Geometry'),

-- ELA Grade 1 — Reading Foundational Skills
('IN.ELA.1.RF.1', 'Demonstrate understanding of the organization and basic features of print.', 'Understanding How Books Work', 'Your child understands how books are organized and how we read them.', 'ELA', 1, 'Reading Foundational Skills'),
('IN.ELA.1.RF.2', 'Demonstrate understanding of spoken words, syllables, and sounds (phonemes).', 'Hearing Sounds in Words', 'Your child learns to hear and work with the individual sounds in words.', 'ELA', 1, 'Reading Foundational Skills'),
('IN.ELA.1.RF.3', 'Know and apply grade-level phonics and word analysis skills in decoding words.', 'Sounding Out Words', 'Your child uses letter sounds to read and decode new words.', 'ELA', 1, 'Reading Foundational Skills'),
('IN.ELA.1.RF.4', 'Read with sufficient accuracy and fluency to support comprehension.', 'Reading Smoothly', 'Your child reads accurately and at a good pace to understand what they read.', 'ELA', 1, 'Reading Foundational Skills'),

-- ELA Grade 1 — Reading Literature
('IN.ELA.1.RL.1', 'Ask and answer questions about key details in a text.', 'Understanding Story Details', 'Your child asks and answers questions about important parts of stories.', 'ELA', 1, 'Reading Literature'),
('IN.ELA.1.RL.2', 'Retell stories, including key details, and demonstrate understanding of their central message or lesson.', 'Retelling Stories', 'Your child retells stories and understands the lesson or message.', 'ELA', 1, 'Reading Literature'),
('IN.ELA.1.RL.3', 'Describe characters, settings, and major events in a story, using key details.', 'Story Elements', 'Your child describes the people, places, and events in stories.', 'ELA', 1, 'Reading Literature'),
('IN.ELA.1.RL.4', 'Identify words and phrases in stories or poems that suggest feelings or appeal to the senses.', 'Descriptive Language', 'Your child finds words that describe feelings and senses in stories.', 'ELA', 1, 'Reading Literature'),

-- ELA Grade 1 — Writing
('IN.ELA.1.W.1', 'Write opinion pieces in which they introduce the topic or name the book they are writing about, state an opinion, supply a reason for the opinion, and provide some sense of closure.', 'Writing Opinions', 'Your child writes their opinion about something and gives a reason for it.', 'ELA', 1, 'Writing'),
('IN.ELA.1.W.2', 'Write informative/explanatory texts in which they name a topic, supply some facts about the topic, and provide some sense of closure.', 'Writing to Explain', 'Your child writes to explain or share information about a topic.', 'ELA', 1, 'Writing'),
('IN.ELA.1.W.3', 'Write narratives in which they recount two or more appropriately sequenced events, include some details regarding what happened, use temporal words to signal event order, and provide some sense of closure.', 'Writing Stories', 'Your child writes stories that tell events in order with details.', 'ELA', 1, 'Writing'),

-- Math Grade 1 — Number Sense
('IN.MATH.1.NS.1', 'Count to 120, starting at any number less than 120.', 'Counting to 120', 'Your child can count all the way to 120 starting from any number.', 'Math', 1, 'Number Sense'),
('IN.MATH.1.NS.2', 'Understand that the two digits of a two-digit number represent amounts of tens and ones.', 'Tens and Ones', 'Your child understands that numbers are made of tens and ones.', 'Math', 1, 'Number Sense'),
('IN.MATH.1.NS.3', 'Compare two two-digit numbers based on meanings of the tens and ones digits, recording the results of comparisons with the symbols >, =, and <.', 'Comparing Two-Digit Numbers', 'Your child compares two-digit numbers and uses comparison symbols.', 'Math', 1, 'Number Sense'),
('IN.MATH.1.NS.4', 'Order three two-digit whole numbers and justify the ordering using a number line.', 'Ordering Numbers', 'Your child puts numbers in order and explains the ordering.', 'Math', 1, 'Number Sense'),

-- Math Grade 1 — Computation and Algebra
('IN.MATH.1.CA.1', 'Add and subtract within 20.', 'Adding and Subtracting to 20', 'Your child adds and subtracts numbers up to 20.', 'Math', 1, 'Computation and Algebra'),
('IN.MATH.1.CA.2', 'Solve word problems that call for addition of three whole numbers whose sum is less than or equal to 20, using objects, drawings, and equations with a symbol for the unknown number.', 'Word Problems with Three Numbers', 'Your child solves word problems by adding up to three numbers.', 'Math', 1, 'Computation and Algebra'),
('IN.MATH.1.CA.3', 'Apply properties of operations as strategies to add and subtract.', 'Properties of Addition and Subtraction', 'Your child uses math rules to make adding and subtracting easier.', 'Math', 1, 'Computation and Algebra'),
('IN.MATH.1.CA.4', 'Understand the meaning of the equal sign, and determine if equations involving addition and subtraction are true or false.', 'Understanding Equals', 'Your child understands what the equals sign means and checks equations.', 'Math', 1, 'Computation and Algebra'),

-- Math Grade 1 — Measurement
('IN.MATH.1.M.1', 'Order three objects by length; compare the lengths of two objects indirectly by using a third object.', 'Comparing Lengths', 'Your child orders objects by length and compares them.', 'Math', 1, 'Measurement'),
('IN.MATH.1.M.2', 'Express the length of an object as a whole number of length units, by laying multiple copies of a shorter object end to end.', 'Measuring with Units', 'Your child measures objects using other objects as units.', 'Math', 1, 'Measurement'),

-- Science Grade 4
('IN.SCI.4.PS.1', 'Investigate and observe that light travels in a straight line until it strikes an object or travels from one medium to another.', 'How Light Travels', 'Your child explores how light moves in straight lines until something gets in the way.', 'Science', 4, 'Physical Science'),
('IN.SCI.4.PS.2', 'Investigate and observe that light can be reflected, refracted, or absorbed.', 'Reflection, Refraction, Absorption', 'Your child discovers how light bounces off, bends through, or is absorbed by objects.', 'Science', 4, 'Physical Science'),
('IN.SCI.4.ESS.1', 'Observe and describe how changes in speed or direction of an object are caused by forces.', 'Forces and Motion', 'Your child learns how pushes and pulls change how things move.', 'Science', 4, 'Earth and Space Science'),
('IN.SCI.4.ESS.2', 'Describe the effects of common forces on objects such as the effect of gravity on falling objects and the effect of the sun on water and soil.', 'Effects of Forces', 'Your child explores how gravity and the sun affect everyday things.', 'Science', 4, 'Earth and Space Science'),
('IN.SCI.4.LS.1', 'Use evidence to construct an explanation for how the variations in characteristics among individuals of the same species may provide advantages in surviving.', 'How Living Things Adapt', 'Your child explores why differences between animals can help them survive.', 'Science', 4, 'Life Science'),
('IN.SCI.4.LS.2', 'Obtain and combine information about ways individual communities use science ideas to protect the Earth''s resources and environment.', 'Protecting Our Resources', 'Your child learns how communities protect natural resources.', 'Science', 4, 'Life Science'),

-- Math Grade 3 — Number Sense
('IN.MATH.3.NS.1', 'Understand a fraction 1/b as the quantity formed by 1 part when a whole is partitioned into b equal parts.', 'What Fractions Mean', 'Your child understands what fractions are — equal parts of a whole.', 'Math', 3, 'Number Sense'),
('IN.MATH.3.NS.2', 'Understand a fraction as a number on the number line; represent fractions on a number line diagram.', 'Fractions on a Number Line', 'Your child places fractions on a number line.', 'Math', 3, 'Number Sense'),
('IN.MATH.3.NS.3', 'Explain equivalence of fractions in special cases, and compare fractions by reasoning about their size.', 'Comparing Fractions', 'Your child compares fractions and finds equivalent ones.', 'Math', 3, 'Number Sense'),

-- Math Grade 3 — Computation and Algebra
('IN.MATH.3.CA.1', 'Multiply and divide within 100 using strategies such as the relationship between multiplication and division.', 'Multiplication and Division within 100', 'Your child multiplies and divides numbers up to 100.', 'Math', 3, 'Computation and Algebra'),
('IN.MATH.3.CA.2', 'Fluently add and subtract within 1000 using strategies and algorithms based on place value.', 'Adding and Subtracting to 1000', 'Your child fluently adds and subtracts numbers up to 1000.', 'Math', 3, 'Computation and Algebra'),
('IN.MATH.3.CA.3', 'Solve two-step word problems using the four operations.', 'Two-Step Word Problems', 'Your child solves word problems that require two math steps.', 'Math', 3, 'Computation and Algebra'),

-- Math Grade 2 — Number Sense
('IN.MATH.2.NS.1', 'Count within 1000; skip-count by 5s, 10s, and 100s.', 'Counting and Skip Counting', 'Your child counts up to 1000 and skip-counts by 5s, 10s, and 100s.', 'Math', 2, 'Number Sense'),
('IN.MATH.2.NS.2', 'Understand that the three digits of a three-digit number represent amounts of hundreds, tens, and ones.', 'Hundreds, Tens, and Ones', 'Your child understands place value in three-digit numbers.', 'Math', 2, 'Number Sense'),

-- Math Kindergarten
('IN.MATH.K.NS.1', 'Count to 100 by ones and by tens.', 'Counting to 100', 'Your child can count all the way to 100, including by tens.', 'Math', 0, 'Number Sense'),
('IN.MATH.K.NS.2', 'Count forward beginning from a given number within the known sequence.', 'Counting On', 'Your child starts counting from any number, not just 1.', 'Math', 0, 'Number Sense'),
('IN.MATH.K.NS.3', 'Write numbers from 0 to 20. Represent a number of objects with a written numeral 0–20.', 'Writing Numbers', 'Your child writes the numbers 0 through 20.', 'Math', 0, 'Number Sense'),
('IN.MATH.K.CA.1', 'Represent addition and subtraction with objects, fingers, mental images, drawings, sounds, acting out situations, verbal explanations, expressions, or equations.', 'Introduction to Addition and Subtraction', 'Your child learns what addition and subtraction mean using objects and drawings.', 'Math', 0, 'Computation and Algebra')

ON CONFLICT (code) DO NOTHING;
