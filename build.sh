#!/usr/bin/env bash
# Rebuilds every top-level *.html page from partials/head.html + partials/header.html
# + body/<page>.html + partials/footer.html.
set -e
cd "$(dirname "$0")"

assemble() {
  page="$1"; title="$2"; desc="$3"; path="$4"
  sed -e "s#{{TITLE}}#$title#" -e "s#{{DESC}}#$desc#" -e "s#{{PATH}}#$path#" partials/head.html > /tmp/yifo_head_tmp.html
  cat /tmp/yifo_head_tmp.html partials/header.html "body/$page.html" partials/footer.html > "$page.html"
  echo "built $page.html"
}

# The canonical homepage is the domain root. home.html remains as a compatibility
# build artifact, while Vercel redirects /home and /index.html to /.
assemble "index" "YIFO — Young Innovative Farmers Organization" "Young Innovative Farmers Organization (YIFO) is a youth-led organization in South Sudan advancing climate-smart agriculture, innovation, sustainable livelihoods, youth empowerment, and community development." "/"
cp index.html home.html

assemble "about" "About YIFO — Mission, Vision and Values" "Learn about Young Innovative Farmers Organization: our mission, vision, values, and approach to youth-led agricultural development in South Sudan." "/about"
assemble "our-work" "Our Work — YIFO" "Explore how YIFO connects youth empowerment, agriculture, innovation, climate resilience, livelihoods, and community development." "/our-work"
assemble "programs" "Programs — YIFO" "Explore YIFO's core program areas: youth empowerment, climate-smart agriculture, innovation, entrepreneurship, environment, and community resilience." "/programs"
assemble "projects" "Projects — YIFO" "Explore YIFO projects and initiatives, including Youth Opportunities and climate and environment programming in South Sudan." "/projects"
assemble "impact" "Impact — YIFO" "See how YIFO measures results through verified data, participant feedback, community voices, learning, and transparent reporting." "/impact"
assemble "stories" "Stories and News — YIFO" "Read field stories, organization news, and updates from YIFO programs, projects, and community activities." "/stories"
assemble "team" "Leadership and Team — YIFO" "Meet YIFO's Board of Directors, Executive Leadership, and organizational structure." "/team"
assemble "get-involved" "Get Involved — YIFO" "Volunteer, partner, support, or share your expertise with Young Innovative Farmers Organization." "/get-involved"
assemble "partnerships" "Partnerships — YIFO" "YIFO welcomes partnerships with governments, NGOs, UN agencies, foundations, universities, communities, and the private sector." "/partnerships"
assemble "resources" "Resources — YIFO" "Access reports, publications, training materials, policies, and organizational documents from YIFO." "/resources"
assemble "contact" "Contact — YIFO" "Contact Young Innovative Farmers Organization (YIFO) in Juba, South Sudan." "/contact"
assemble "privacy" "Privacy Policy — YIFO" "How Young Innovative Farmers Organization collects, uses, and protects information submitted through this website." "/privacy"
assemble "terms" "Terms of Website Use — YIFO" "Terms that apply to your use of the Young Innovative Farmers Organization website." "/terms"
assemble "404" "Page Not Found — YIFO" "The page you are looking for could not be found." "/404"

echo "Done."
