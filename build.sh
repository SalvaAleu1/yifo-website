#!/usr/bin/env bash
# Rebuilds every top-level *.html page from partials/head.html + partials/header.html
# + body/<page>.html + partials/footer.html. Run this after editing anything in
# partials/ or body/ so the change appears on every generated page.
set -e
cd "$(dirname "$0")"

assemble() {
  page="$1"; title="$2"; desc="$3"; path="$4"
  sed -e "s#{{TITLE}}#$title#" -e "s#{{DESC}}#$desc#" -e "s#{{PATH}}#$path#" partials/head.html > /tmp/yifo_head_tmp.html
  cat /tmp/yifo_head_tmp.html partials/header.html "body/$page.html" partials/footer.html > "$page.html"
  echo "built $page.html"
}

assemble "index" "YIFO — Young Innovative Farmers Organization" "Youth-led organization advancing climate-smart agriculture, innovation, and community development." "/"
assemble "about" "About YIFO — Mission, Vision and Values" "Learn about Young Innovative Farmers Organization: our mission, vision, values, and approach to youth-led agricultural development." "/about"
assemble "our-work" "Our Work — YIFO" "How YIFO's thematic areas, programs, and projects connect youth, agriculture, innovation, and climate resilience." "/our-work"
assemble "programs" "Programs — YIFO" "Explore YIFO's core program areas: youth in agriculture, climate-smart agriculture, innovation, entrepreneurship, environment, and community resilience." "/programs"
assemble "projects" "Projects — YIFO" "See YIFO's active and planned projects, including the Youth Opportunities initiative." "/projects"
assemble "impact" "Impact — YIFO" "How YIFO measures impact honestly, with verified figures and real stories only." "/impact"
assemble "stories" "Stories and News — YIFO" "Field notes, organization news, and updates from YIFO programs and projects." "/stories"
assemble "team" "Leadership and Team — YIFO" "Meet YIFO's Board of Directors, Executive Leadership, and organizational structure." "/team"
assemble "get-involved" "Get Involved — YIFO" "Volunteer, partner, support, or share your expertise with Young Innovative Farmers Organization." "/get-involved"
assemble "partnerships" "Partnerships — YIFO" "YIFO seeks partnerships with governments, NGOs, UN agencies, foundations, universities, and the private sector." "/partnerships"
assemble "resources" "Resources — YIFO" "Reports, publications, training materials, and organizational documents from YIFO." "/resources"
assemble "contact" "Contact — YIFO" "Get in touch with Young Innovative Farmers Organization." "/contact"
assemble "privacy" "Privacy Policy — YIFO" "How Young Innovative Farmers Organization collects, uses, and protects information submitted through this website." "/privacy"
assemble "terms" "Terms of Website Use — YIFO" "Terms that apply to your use of the Young Innovative Farmers Organization website." "/terms"
assemble "404" "Page Not Found — YIFO" "The page you are looking for could not be found." "/404"

echo "Done. Open index.html with Live Server, or run: npm start"
