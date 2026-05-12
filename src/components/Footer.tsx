import { Compass } from "lucide-react";
import { Link } from "react-router-dom";

const Footer = () => {
  const columns = [
    {
      title: "Explore",
      links: ["Destinations", "Itineraries", "Hotels", "Restaurants", "Activities"],
    },
    {
      title: "Support",
      links: ["Help Center", "Safety", "Cancellation", "Contact Us"],
    },
    {
      title: "Company",
      links: ["About", "Careers", "Press", "Blog"],
    },
  ];

  return (
    <footer className="bg-card border-t border-border py-16">
      <div className="container mx-auto px-6">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
          <div>
            <Link to="/" className="flex items-center gap-2 mb-4">
              <div className="w-7 h-7 bg-primary rounded-lg flex items-center justify-center">
                <Compass className="w-4 h-4 text-primary-foreground" />
              </div>
              <span className="font-heading font-bold text-foreground">CheeseCake</span>
            </Link>
            <p className="text-sm text-muted-foreground leading-relaxed">
              AI-powered travel planning for unforgettable journeys around the world.
            </p>
          </div>
          {columns.map((col) => (
            <div key={col.title}>
              <h4 className="font-heading font-semibold text-sm text-foreground mb-4">{col.title}</h4>
              <ul className="space-y-2.5">
                {col.links.map((link) => (
                  <li key={link}>
                    <a href="#" className="text-sm text-muted-foreground hover:text-foreground transition-colors">
                      {link}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <div className="border-t border-border mt-12 pt-8 flex flex-col md:flex-row items-center justify-between gap-4">
          <p className="text-xs text-muted-foreground">© 2024 CheeseCake. All rights reserved.</p>
          <div className="flex gap-6">
            <a href="#" className="text-xs text-muted-foreground hover:text-foreground">Privacy</a>
            <a href="#" className="text-xs text-muted-foreground hover:text-foreground">Terms</a>
            <a href="#" className="text-xs text-muted-foreground hover:text-foreground">Cookies</a>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
